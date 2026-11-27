import { BasePage } from './base-page';
import { resolveLocator, resolveLocatorWith } from '../utils/locator-map';
import { IAutomationBackend } from '../core/backends/iautomation-backend';

const MODULE = 'arise-assessment';

export class AssessmentPage extends BasePage {
  constructor(backend: IAutomationBackend) {
    super(backend);
  }

  private loc(key: string): string {
    return resolveLocator(MODULE, key);
  }

  async agreeToRulesAndStart(): Promise<void> {
    await this.waitFor(this.loc('rulesDialogAgreeCheckbox'));
    await this.click(this.loc('rulesDialogAgreeCheckbox'));
    await this.click(this.loc('rulesDialogStartButton'));
    await this.waitFor(this.loc('questionHeading'), 90_000);
  }

  private async currentQuestion(): Promise<string> {
    return (await this.getText(this.loc('questionHeading'))).trim();
  }

  /** Waits for the next question to replace `previous`. */
  private async waitForNewQuestion(previous: string): Promise<void> {
    const deadline = Date.now() + 15_000;
    while (Date.now() < deadline) {
      const now = await this.currentQuestion().catch(() => previous);
      if (now !== previous) return;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    throw new Error(`The assessment did not move on from "${previous}"`);
  }

  /**
   * Answers every question with a known wrong option (from testdata) and submits, to fail on purpose.
   * A question with no known wrong answer gets option A.
   */
  async answerEveryQuestionWrongly(wrongAnswers: Record<string, string>, questionCount = 5): Promise<void> {
    for (let index = 1; index <= questionCount; index += 1) {
      const question = await this.currentQuestion();
      const wrong = wrongAnswers[question];
      const option = wrong ? resolveLocatorWith(MODULE, 'optionByText', { text: wrong }) : this.loc('firstOptionButton');
      await this.waitFor(option);
      await this.click(option);

      if (index < questionCount) {
        await this.waitFor(this.loc('nextQuestionButton'));
        await this.click(this.loc('nextQuestionButton'));
        await this.waitForNewQuestion(question);
      } else {
        await this.waitFor(this.loc('submitAssessmentButton'));
        await this.click(this.loc('submitAssessmentButton'));
      }
    }
  }

  async expectMessage(text: string, timeoutMs = 30_000): Promise<void> {
    await this.waitFor(resolveLocatorWith(MODULE, 'messageText', { text }), timeoutMs);
  }

  async rejectRetest(): Promise<void> {
    await this.waitFor(this.loc('rejectRetestButton'));
    await this.click(this.loc('rejectRetestButton'));
  }
}
