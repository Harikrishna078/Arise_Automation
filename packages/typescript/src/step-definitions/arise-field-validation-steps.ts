import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { PageFactory } from '../utilities/page-factory';
import { buildApplicant } from '../utilities/applicant';
import { sharedRun } from '../support/shared-browser';
import {
  completePersonalInformation,
  requireApplicant,
  startManualRegistration,
  verifyApplicantEmail,
} from '../utilities/registration-journey';

// The first scenario verifies the email (waits for a code), so these steps get a longer limit.
const LONG = { timeout: 600_000 };

function expect(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

/** "15 May 1975" -> { day: '15', month: 'May', year: '1975' } */
function parseDate(text: string): { day: string; month: string; year: string } {
  const match = text.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (!match) throw new Error(`Date "${text}" must look like "15 May 1975"`);
  return { day: match[1], month: match[2], year: match[3] };
}

// ---- Starting points: one shared browser, the email is verified once, then scenarios carry on ----

/** Verifies the email the first time only; later scenarios reuse the same verified applicant and page. */
async function ensureVerified(world: CustomWorld): Promise<void> {
  if (!sharedRun.applicant) {
    sharedRun.applicant = buildApplicant('Clinical RN', 5);
    world.applicant = sharedRun.applicant;
    await startManualRegistration(world);
    await verifyApplicantEmail(world);
  }
  world.applicant = sharedRun.applicant;
}

async function ensureOnPersonalInformation(world: CustomWorld): Promise<void> {
  const registration = PageFactory.getRegistrationPage(world.backend);
  if (!(await registration.isPersonalInformationShown())) {
    await registration.goBack();
    await registration.waitForPersonalInformation();
  }
}

Given('the shared browser is verified and on the personal information step', LONG, async function (this: CustomWorld) {
  await ensureVerified(this);
  await ensureOnPersonalInformation(this);
});

Given('the shared browser is on the expertise step', LONG, async function (this: CustomWorld) {
  await ensureVerified(this);
  const registration = PageFactory.getRegistrationPage(this.backend);
  if (!(await registration.isExpertiseShown())) {
    await completePersonalInformation(this);
  }
});

When('the date of birth is changed to {string}', LONG, async function (this: CustomWorld, born: string) {
  const applicant = requireApplicant(this);
  const date = parseDate(born);
  applicant.dob = date;
  const registration = PageFactory.getRegistrationPage(this.backend);
  if (await registration.isExpertiseShown()) {
    await registration.goBack();
    await registration.waitForPersonalInformation();
  }
  await registration.enterDateOfBirth(date.month, date.day, date.year);
  await registration.continueUntilShown(registration.expertiseLocator());
});

// ---- Step 1 --------------------------------------------------------------------------

When('they continue without filling any field', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).continueToNextStep();
});

Then('each of these fields shows its message:', async function (this: CustomWorld, table: DataTable) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  for (const row of table.hashes()) {
    await registration.expectFieldMessage(row.field, row.message);
  }
});

/**
 * One row at a time: type the value, press Continue, then check what the field shows and the message under it.
 * An empty "shown" column skips the value check; an empty "message" column means no warning is expected.
 */
When('they enter these values in {string}:', async function (this: CustomWorld, field: string, table: DataTable) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  for (const row of table.hashes()) {
    await registration.typeInField(field, row.value);
    await registration.continueToNextStep();
    if (row.shown) {
      const actual = await registration.valueOfField(field);
      expect(actual === row.shown, `${field}: after typing "${row.value}" expected the field to show "${row.shown}" but it shows "${actual}"`);
    }
    if (row.message) {
      await registration.expectFieldMessage(field, row.message);
    } else if (registration.hasMessageLabel(field)) {
      await registration.expectNoFieldError(field);
    }
  }
});

When('they enter these dates of birth:', async function (this: CustomWorld, table: DataTable) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  for (const row of table.hashes()) {
    await registration.enterDateOfBirth(row.month, row.day, row.year);
    await registration.continueToNextStep();
    await registration.expectFieldMessage('Date of birth', row.message);
  }
});

Then('the {string} drop-down offers:', async function (this: CustomWorld, name: string, table: DataTable) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  await registration.openDropdown(name);
  for (const row of table.hashes()) {
    await registration.waitForOption(row.option);
  }
  await registration.closeOpenDropdown();
});

Then(
  'the {string} drop-down does not offer {string}',
  async function (this: CustomWorld, name: string, option: string) {
    const registration = PageFactory.getRegistrationPage(this.backend);
    await registration.openDropdown(name);
    await registration.waitForOption('Alabama');
    const offered = await registration.isOptionOffered(option);
    await registration.closeOpenDropdown();
    expect(!offered, `The "${name}" drop-down should not offer "${option}"`);
  },
);

Then('SMS consent is checked by default', async function (this: CustomWorld) {
  expect(await PageFactory.getRegistrationPage(this.backend).isSmsConsentChecked(), 'SMS consent is not checked');
});

// ---- Step 2 --------------------------------------------------------------------------

Then('the role list shows {string}', async function (this: CustomWorld, text: string) {
  await PageFactory.getRegistrationPage(this.backend).expectVisibleText(text);
});

When('they choose industry {string}', async function (this: CustomWorld, industry: string) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  await registration.waitForExpertise();
  await registration.pick(registration.expertiseLocator(), industry);
});

When(
  'they enter these years of experience and see the level:',
  async function (this: CustomWorld, table: DataTable) {
    const registration = PageFactory.getRegistrationPage(this.backend);
    for (const row of table.hashes()) {
      // The level only updates when the years change, so move off the current value first.
      await registration.typeInField('Years of experience', row.years === '9' ? '8' : '9');
      await registration.typeInField('Years of experience', row.years);
      const deadline = Date.now() + 8000;
      let level = await registration.seniorityText();
      while (!level.startsWith(row.level) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        level = await registration.seniorityText();
      }
      expect(level.startsWith(row.level), `${row.years} years: expected level "${row.level}" but the field shows "${level}"`);
    }
  },
);

Then('the years of experience field cleans these entries:', async function (this: CustomWorld, table: DataTable) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  for (const row of table.hashes()) {
    await registration.typeInField('Years of experience', row.typed);
    const actual = await registration.valueOfField('Years of experience');
    expect(actual === row.shown, `Typing "${row.typed}" in years of experience: expected "${row.shown}" but it shows "${actual}"`);
  }
});

When('they add an education entry', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickKey('addEducationButton');
});

When('they upload the sample profile document', async function (this: CustomWorld) {
  const applicant = requireApplicant(this);
  await PageFactory.getRegistrationPage(this.backend).uploadProfileDocument(applicant.profileDocumentPath);
});

Then('the profile document shows the file name {string}', async function (this: CustomWorld, name: string) {
  await PageFactory.getRegistrationPage(this.backend).expectVisibleText(name);
});

Then('the certifications offered are:', async function (this: CustomWorld, table: DataTable) {
  const registration = PageFactory.getRegistrationPage(this.backend);
  for (const row of table.hashes()) {
    expect(await registration.isCertificationOffered(row.certification), `Certification "${row.certification}" is not offered`);
  }
});

Then('the hourly rate range reads {string}', async function (this: CustomWorld, text: string) {
  await PageFactory.getRegistrationPage(this.backend).expectVisibleText(text);
});

Then('the message says {string}', async function (this: CustomWorld, text: string) {
  await PageFactory.getRegistrationPage(this.backend).expectVisibleText(text);
});
