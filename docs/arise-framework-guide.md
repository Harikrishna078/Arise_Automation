# Arise HALO Automation Framework: How It Works

## 1. Summary

This document explains how our test automation for Arise HALO is built, how a test runs from start to finish, and how we choose which tests run, on which environment, and when a deploy triggers them.

Tests are written as plain-English scenarios. Nobody has to read code to understand what a scenario checks. Behind each sentence is a small piece of code that knows how to do it on the real screens.

The code is split into layers so that a change in one place does not break the rest. If a button changes on the page, one line in a selector file changes. If a flow changes, one helper changes and every scenario that uses it is fixed together. Test code never talks to the browser directly. It always goes through one thin layer, so the browser tool (Playwright today, Selenium as an option) can be swapped without rewriting tests.

Everything that differs between environments (addresses, logins, the test mailbox) lives in configuration and secrets, never in the tests. This is what lets the same scenarios run on dev, staging or prod.

Scenarios carry tags such as `@smoke` and `@regression`. A tag expression decides which scenarios run. This is how a deploy can trigger only the scenarios it needs.

One limit to know about: all registration scenarios use one test email, and the app allows a registered email to register only once. Until the registration record is deleted (by hand, or later by an automatic step), a second registering scenario cannot run. Section 6 explains this and what it means for CI.

## 2. Words used in this document

| Word | What it means |
| --- | --- |
| Feature | One `.feature` file. It groups scenarios about one area, for example the registration journeys. |
| Scenario | One test written in plain English, with a single behaviour to check. |
| Step | One line of a scenario (`Given`, `When`, `Then`, `And`). |
| Step definition | The code that runs when a step line appears. Matching is done on the sentence. |
| Page object | A class that knows one area of the app (registration, MSA signing, portal, assessment) and offers actions such as "enter the code". |
| Journey helper | A reusable sequence that spans several screens, such as "register, sign the MSA and set up the account". Several scenarios share it. |
| Locator map | A YAML file of named selectors (`sendCodeButton: 'role=button[name="Send code"]'`). Code asks for the name, never the raw selector. |
| Backend | The one layer that drives the browser. It is Playwright by default and Selenium on request. |
| Profile | A saved set of cucumber options in `cucumber.js`: which folder to run, default tags, run settings. |
| Tag | A label on a scenario, such as `@regression`. Used to choose what runs. |
| Environment | A target such as dev, staging or prod, defined by a YAML file with its addresses. |
| World | The object that carries one scenario's state while it runs: configuration, the browser, the test applicant. |
| Applicant | The generated test person (name, role, years of experience, password) a journey registers. |

## 3. Where things live

| Folder | What it holds |
| --- | --- |
| `features/` | The scenarios: `e2e/` (full journeys), `registration/`, `validation/` (field rules), `examples/`, `templates/`. |
| `resources/locators/` | Locator maps, one per area: registration, MSA, portal, assessment, and `common` for shared elements. |
| `config/` | `default.yaml`, `plugins.yaml` and `environments/*.yaml` (dev, halo-dev2, staging, prod, ci). |
| `testdata/` | Form data for the applicant, the known wrong answers for the assessment, and upload files. |
| `packages/typescript/src/` | The code. `core/` (backend, configuration, reporting), `support/` (cucumber hooks and world), `pages/`, `step-definitions/`, `utilities/` (journeys, mailbox, authenticator codes), `utils/`. |
| `reports/`, `logs/`, `screenshots/`, `videos/`, `traces/`, `network/` | Output of runs. Generated, never committed. |
| `.env` | Secrets and local settings. Never committed. |

## 4. How a test runs, step by step

### Step 1. A scenario states the behaviour

Where: `features/<area>/<name>.feature`.

Each scenario is a short story in `Given / When / Then` form, for example "a registered applicant fails the first assessment and rejects the re-assessment". It is the only part a non-developer needs to read.

- One behaviour per scenario. Scenarios are independent and short, so a failure points at one thing.
- Every scenario is tagged with its type (`@smoke` or `@regression`), its direction (`@positive` or `@negative`) and its area (`@registration`, `@msa`, `@assessment`).
- A tag `@pending` marks a scenario that is expected to fail or whose behaviour is not confirmed. It is skipped by default.

### Step 2. Cucumber matches each line to a step definition

Where: `src/step-definitions/`.

Cucumber reads the sentence and runs the step definition whose text matches. Generic steps such as "I click" live in `common-steps.ts` and are reused first. Steps for one flow live in their own file. A step does very little itself: it calls a page object or a journey helper.

- A step is never duplicated. If a sentence already exists, the scenario reuses it.
- A step that waits for emails or signing is allowed 600 seconds. The default for any other step is 120 seconds.

### Step 3. The step calls a page object or a journey helper

Where: `src/pages/` and `src/utilities/registration-journey.ts`.

A page object holds what is known about one area of the app. A journey helper chains page objects into a whole flow, so "register, sign the MSA, set up the account" is written once and every scenario that needs it calls it.

This is the main reason the suite stays maintainable. When a flow changes, we fix it in one helper and every scenario using it is fixed together.

### Step 4. The page object finds elements through a locator map

Where: `resources/locators/<area>.yaml`.

The page object asks for an element by name, for example `resolveLocator('arise-registration', 'sendCodeButton')`. The name is looked up in the YAML file and returns the selector. Some selectors have a placeholder (`{text}`) that is filled at run time, such as picking an option by its visible text.

- When the app changes a selector, only that line of YAML changes.
- Selectors are chosen to be stable: `data-testid`, role or name first, and position-based or long xpath only when nothing else exists.
- A name that is not in the file stops the step at once with a clear error.

### Step 5. The backend performs the action

Where: `src/core/backends/`.

Pages never call Playwright or Selenium. They call the backend contract, which offers the same small set of actions for any browser tool: open an address, click, type, wait for an element, read text, check visibility, upload a file, take a screenshot.

- Playwright is the default. Selenium can be chosen with one setting. No test code changes either way.
- Raw browser code never appears in a page object or a step file.

### Step 6. Data, email codes and authenticator codes are supplied

Where: `src/utilities/` and `testdata/`.

- **Applicant.** A journey builds a test applicant from the form data in `testdata/`. The seniority level is derived from the years of experience (5 years gives level L3).
- **Email codes.** The app sends an 8-digit code by email. The framework reads the test mailbox over IMAP. It remembers the latest message before pressing "Send code", then accepts only a newer message sent to that address, so an old code is never reused.
- **Authenticator codes.** Account setup shows a setup key. The framework keeps it and calculates the current code itself. If the current code is about to expire, it waits for the next one.
- **Fail fast.** When the email is already registered the app sends no code. The framework checks for the exact message "This email is already registered" right after "Send code" and stops in seconds with a clear reason, instead of waiting for a code that never comes.

### Step 7. The result is recorded

Where: `src/support/hooks.ts`, then `reports/`, `screenshots/`, `logs/`.

| Moment | What happens |
| --- | --- |
| Before the run | Plugins start and the run is announced to the reporting layer. |
| Before each scenario | A browser is started and recording begins. |
| After a failed scenario | A screenshot named `FAILED_<scenario>_<time>.png` is saved, then the browser closes. |
| After the run | An HTML report and the JSON for the Automation Control Center dashboard are written. |

The failure screenshot is the first thing to open. It usually shows the cause on its own.

### Step 8. Choosing the environment and the scenarios

Settings come from three places. The higher one wins.

| Order | Source | Example |
| --- | --- | --- |
| 1 | Environment variables | `AUTO_ENV=staging`, `AUTO_HEADLESS=true`, `AUTO_BACKEND=selenium` |
| 2 | The cucumber profile | `e2e` runs `features/e2e` and skips `@pending` |
| 3 | Defaults | `config/default.yaml` |

The environment YAML (`config/environments/<env>.yaml`) is merged over the defaults and gives the addresses. Logins are never stored there. The YAML names the secret that holds each login, and the value comes from `.env` or from the CI secret store.

The scenarios are chosen with a tag expression. A command-line `--tags` replaces the profile's tags. A dry run on `features/e2e` gave these counts:

| You want | Tag expression | Scenarios |
| --- | --- | --- |
| The quick gate | `@smoke` | 1 |
| Everything except known defects | `@regression and not @pending` | 4 |
| Only failing-path checks on the assessment | `@negative and @assessment` | 1 |

Expressions support `and`, `or`, `not` and brackets.

Run commands, from `packages/typescript`:

| Command | Runs |
| --- | --- |
| `npm run test:smoke` | the example smoke tests |
| `npm run test:registration` | the registration features |
| `npm run test:validation` | the Step 1 and Step 2 field-validation features |
| `npm run test:e2e` | the E2E journeys, without `@pending` |
| `npm run test:e2e:pending` | only the `@pending` scenarios |

To run a single scenario: `npx cross-env AUTO_ENV=halo-dev2 cucumber-js --profile e2e --name "E2E-03"`.

## 5. Adding a new test

1. Walk the flow in the live app (the Playwright MCP is configured in `.mcp.json`) and note stable selectors.
2. Add the selectors to the locator map for that area. Reuse `common.yaml` for shared elements.
3. Write the scenario in `features/<area>/<name>.feature`, tag it, and reuse existing steps first.
4. If the screen needs its own logic, add a page object that extends `BasePage` and register it in `page-factory.ts`.
5. Add step definitions only for sentences that do not exist yet.
6. Add a cucumber profile and an npm script (copy the `e2e` ones), then run until it passes.

Rules that always apply: no hardcoded addresses or credentials, no raw browser code in pages or steps, and no generated output committed.

## 6. Running in CI/CD

The flow below shows how a deploy triggers the tests and how the environment and the tags are chosen. The workflow is a proposal. It is not in the repository yet.

### Step 1. A deploy finishes and starts the workflow

There are three ways in. All three pass the same three values: the environment, the tag expression and the profile.

| Trigger | Used when |
| --- | --- |
| Called from the deploy workflow | The deploy runs in this repository. The deploy job finishes, then calls the test workflow with `needs: deploy`. |
| `repository_dispatch` (event `deployed`) | The deploy runs in another tool such as Jenkins or Azure DevOps. It sends the event with the three values at the end of its deploy. |
| Manual run | Someone starts it from the Actions tab and picks the values from a form. |

### Step 2. The workflow prepares the run

- `AUTO_ENV` is set to the deployed environment, so the tests point at the right address.
- Logins and mailbox settings come from the secrets stored for that environment. Nothing is written in the workflow file.
- The browser runs headless on a clean machine. Node and the browser are installed fresh.
- Only one run per environment is allowed at a time, because all runs share one test email.

### Step 3. The scenarios are selected by tag

The workflow runs `cucumber-js --profile <profile> --tags "<expression>"`. The expression is passed through an environment variable and never written into the command text, so a tag expression cannot inject commands.

The npm scripts cannot be used here. They set `AUTO_ENV=halo-dev2` themselves, which would override the environment chosen by the deploy.

### Step 4. The result is published

The run fails the pipeline if any selected scenario fails. The HTML report, the failure screenshots and the logs are saved as run artifacts for 7 days.

### Which tags for which deploy

| Deploy to | Tag expression | Why |
| --- | --- | --- |
| dev | `@smoke and not @pending` | A fast gate on every deploy. |
| staging | `@regression and not @pending` | The full regression before promotion. |
| prod | Not defined yet | The current scenarios create real applicants, so they must not run on prod. A read-only tag (for example `@readonly`) must be added first. |

### Example workflow

```yaml
name: Arise E2E
on:
  workflow_dispatch:
    inputs:
      environment: { type: choice, options: [dev, staging, prod], default: dev }
      tags:        { type: string, default: "@smoke and not @pending" }
      profile:     { type: choice, options: [e2e, validation, registration], default: e2e }
  workflow_call:
    inputs:
      environment: { type: string, required: true }
      tags:        { type: string, default: "@smoke and not @pending" }
      profile:     { type: string, default: e2e }
  repository_dispatch:
    types: [deployed]

concurrency:
  group: arise-e2e-${{ inputs.environment || github.event.client_payload.environment }}
  cancel-in-progress: false

jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 45
    environment: ${{ inputs.environment || github.event.client_payload.environment }}
    env:
      AUTO_ENV: ${{ inputs.environment || github.event.client_payload.environment }}
      AUTO_HEADLESS: "true"
      AUTO_BACKEND: playwright
      TAGS: ${{ inputs.tags || github.event.client_payload.tags || '@smoke and not @pending' }}
      PROFILE: ${{ inputs.profile || github.event.client_payload.profile || 'e2e' }}
      AUTO_ROLE_ADMIN_USERNAME: ${{ secrets.AUTO_ROLE_ADMIN_USERNAME }}
      AUTO_ROLE_ADMIN_PASSWORD: ${{ secrets.AUTO_ROLE_ADMIN_PASSWORD }}
      AUTO_MAIL_USER: ${{ secrets.AUTO_MAIL_USER }}
      AUTO_MAIL_APP_PASSWORD: ${{ secrets.AUTO_MAIL_APP_PASSWORD }}
      AUTO_MAIL_BASE_ADDRESS: ${{ secrets.AUTO_MAIL_BASE_ADDRESS }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20", cache: npm, cache-dependency-path: packages/typescript/package-lock.json }
      - run: npm ci
        working-directory: packages/typescript
      - run: npx playwright install --with-deps chromium
        working-directory: packages/typescript
      - name: Run scenarios
        working-directory: packages/typescript
        run: npx cucumber-js --profile "$PROFILE" --tags "$TAGS"
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: arise-e2e-${{ env.AUTO_ENV }}-${{ github.run_id }}
          path: |
            reports/
            screenshots/
            logs/
          retention-days: 7
```

## 7. Reading a failure

| What you see | What it means | What to do |
| --- | --- | --- |
| "<email> is already registered, so no code was sent" | The test email still has a registration record. | Delete the record in the admin portal, wait until a new registration for that email is accepted, then run again. |
| Timeout waiting for an element | A selector no longer matches, or the page did not reach that screen. | Open the `FAILED_*` screenshot to see which screen it stopped on, then fix the locator map line. |
| "The email code was rejected as invalid or expired" | An older or already used code was entered. | Run again. Check that no other run is using the same mailbox at the same time. |
| "Account setup did not finish: the page is still on portal access" | The authenticator code or password step did not complete. | Check the screenshot and the report for the last message the page showed. |

## 8. Points to confirm

Our proposals. These are our own suggestions and have not been agreed yet.

1. Use a separate workflow file, `arise-e2e.yml`, triggered by a deploy with the environment, tags and profile as inputs.
2. Use `@smoke` for dev deploys and `@regression` for staging deploys.
3. Keep one run per environment at a time until the shared test email is no longer a limit.

Our questions.

1. The shared test email. Should we add an automatic cleanup that deletes the registration record through the admin portal before each registering scenario, or should each run use its own alias address? This decides whether CI can run more than one registering scenario.
2. Production. Which scenarios, if any, may run on prod? A read-only set needs a new tag, and it must not register applicants.
3. Staging and prod addresses. Their environment files still hold placeholders. Who provides the real addresses and the logins?
