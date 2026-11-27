export interface ScenarioArtifacts {
  videoPath?: string;
  tracePath?: string;
  harPath?: string;
}

export interface IAutomationBackend {
  launch(): Promise<void>;
  quit(): Promise<void>;
  navigate(url: string): Promise<void>;
  click(locator: string): Promise<void>;
  type(locator: string, text: string): Promise<void>;
  waitFor(locator: string, timeoutMs?: number): Promise<void>;
  screenshot(filePath: string): Promise<void>;
  getCurrentUrl(): Promise<string>;
  getTitle(): Promise<string>;
  getText(locator: string): Promise<string>;
  getValue(locator: string): Promise<string>;
  isVisible(locator: string): Promise<boolean>;
  uploadFile(locator: string, filePath: string): Promise<void>;
  saveSession?(): Promise<void>;
  loadSession?(): Promise<void>;
  beginScenario?(scenarioSlug: string): Promise<void>;
  endScenario?(): Promise<ScenarioArtifacts>;
}

export type BackendType = 'playwright' | 'selenium' | 'cypress' | 'puppeteer' | 'webdriverio';
