import { CustomWorld } from './world';
import { IAutomationBackend } from '../core/backends/iautomation-backend';
import { getSharedDriver } from './test-run-context';
import { Applicant } from '../utilities/applicant';

/**
 * Scenarios tagged @shared-browser run in ONE browser that stays open for the whole run.
 * Used where a scenario cannot start fresh because the email it verified can only be used once:
 * the first scenario verifies the email, every later scenario continues from where the last one stopped.
 * Scenarios therefore run in file order and must not assume a clean form.
 */
export const SHARED_BROWSER_TAG = '@shared-browser';

/** What the shared browser session has set up so far (the verified applicant). */
export const sharedRun: { applicant?: Applicant } = {};

let began = false;
let sharedBackend: IAutomationBackend | undefined;

export function isSharedBrowserScenario(tagNames: readonly string[]): boolean {
  return tagNames.includes(SHARED_BROWSER_TAG);
}

export async function acquireSharedBackend(world: CustomWorld): Promise<IAutomationBackend> {
  const driver = getSharedDriver(world.parameters as Record<string, unknown>, world.role);
  const backend = await driver.start();
  sharedBackend = backend;
  if (!began && backend.beginScenario) {
    await backend.beginScenario('shared-browser-session');
    began = true;
  }
  return backend;
}

/** Finishes the shared session's recording (video, trace) once, at the end of the run. */
export async function finishSharedSession(): Promise<void> {
  if (began && sharedBackend?.endScenario) {
    await sharedBackend.endScenario();
  }
  sharedBackend = undefined;
  began = false;
  sharedRun.applicant = undefined;
}
