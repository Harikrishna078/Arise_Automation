import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  setDefaultTimeout,
  Status,
} from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { logger } from '../core/logging-engine';
import { eventBus } from '../core/event-bus';
import { reportingEngine } from '../core/reporting-engine';
import { pluginManager } from '../core/plugin-manager';
import { resetSharedSession } from './test-run-context';
import { acquireSharedBackend, finishSharedSession, isSharedBrowserScenario } from './shared-browser';
import { screenshotsDir, ensureDir } from '../utils/path-util';
import { slugify } from '../core/dashboard-report-builder';
import { cucumberDurationToMs, msBetween } from '../utils/duration-util';
import fs from 'fs';
import path from 'path';

setDefaultTimeout(120_000);

const scenarioStartTimes = new Map<string, number>();

BeforeAll(async function () {
  await pluginManager.initAll();
  const runName = process.env.AUTO_RUN_NAME ?? 'Automation Test Run';
  eventBus.emit('suite:start', {
    env: process.env.AUTO_ENV ?? 'dev',
    name: runName,
    tags: process.env.AUTO_TAGS?.split(',').filter(Boolean) ?? [],
    totalScenarios: 0,
  });
  logger.info('=== Suite started ===');
});

AfterAll(async function () {
  await finishSharedSession();
  await resetSharedSession();
  const reportPath = reportingEngine.writeHtmlReport();
  const dashboardPath = reportingEngine.writeDashboardReports();
  logger.info(`HTML report: ${reportPath}`);
  logger.info(`Dashboard report: ${dashboardPath}`);
  eventBus.emit('suite:end', {});
  logger.info('=== Suite finished ===');
  logger.close();
  await pluginManager.shutdownAll();
});

Before(async function (this: CustomWorld, { pickle }) {
  const shared = isSharedBrowserScenario(pickle.tags.map((t) => t.name));
  this.backend = shared ? await acquireSharedBackend(this) : await this.driverManager.start();
  const scenarioSlug = slugify(pickle.name);
  scenarioStartTimes.set(scenarioSlug, Date.now());

  // A shared browser keeps one context open for the whole run, so it is begun once and not per scenario.
  if (!shared && this.backend.beginScenario) {
    await this.backend.beginScenario(scenarioSlug);
  }

  const featureName = path.basename(pickle.uri).replace('.feature', '');
  eventBus.emit('scenario:start', {
    name: pickle.name,
    feature: featureName,
    tags: pickle.tags.map((t) => t.name),
    role: this.role,
  });
  await pluginManager.beforeScenario({ name: pickle.name });
});

After(async function (this: CustomWorld, { result, pickle }) {
  const status = result?.status ?? Status.UNKNOWN;
  const scenarioSlug = slugify(pickle.name);
  const startedMs = scenarioStartTimes.get(scenarioSlug) ?? Date.now();
  const finishedMs = Date.now();

  let screenshotPath: string | undefined;
  let currentUrl: string | undefined;
  let videoPath: string | undefined;
  let tracePath: string | undefined;
  let harPath: string | undefined;

  // Capture the failure screenshot and address while the browser page is still open.
  if (status === Status.FAILED && this.backend) {
    try {
      ensureDir(screenshotsDir());
      const file = path.join(screenshotsDir(), `FAILED_${scenarioSlug}_${Date.now()}.png`);
      await this.backend.screenshot(file);
      screenshotPath = file;
      await pluginManager.onFailure({ screenshot: file });
      eventBus.emit('step:fail', { screenshotPath: file });
    } catch (error) {
      logger.warning(`Could not capture the failure screenshot: ${error instanceof Error ? error.message : error}`);
    }
    try {
      currentUrl = await this.backend.getCurrentUrl();
    } catch {
      currentUrl = undefined;
    }
  }

  const sharedScenario = isSharedBrowserScenario(pickle.tags.map((t) => t.name));
  if (!sharedScenario && this.backend?.endScenario) {
    const artifacts = await this.backend.endScenario();
    videoPath = artifacts.videoPath;
    tracePath = artifacts.tracePath;
    harPath = artifacts.harPath;
  }

  // A scenario that owns its browser closes it, otherwise the browser (and the run) can stay open after the last
  // scenario, especially when it was started with a visible window. The shared browser is closed at the end of the run.
  if (!sharedScenario && this.driverManager) {
    await this.driverManager.stop().catch((error: unknown) => {
      logger.warning(`Could not close the browser: ${error instanceof Error ? error.message : error}`);
    });
  }

  const featureName = path.basename(pickle.uri).replace('.feature', '');
  const durationMs =
    cucumberDurationToMs(result?.duration) ||
    msBetween(new Date(startedMs).toISOString(), new Date(finishedMs).toISOString());
  const perStepMs = Math.round(durationMs / Math.max(pickle.steps.length, 1));

  const steps = pickle.steps.map((step, i) => ({
    id: `${scenarioSlug}-step-${i + 1}`,
    name: step.text,
    status:
      status === Status.FAILED && i === pickle.steps.length - 1
        ? 'failed'
        : status === Status.PASSED
          ? 'passed'
          : 'pending',
    durationMs: perStepMs,
    timestamp: new Date().toISOString(),
    hasScreenshot: !!screenshotPath && i === pickle.steps.length - 1,
    retryCount: 0,
    errorMessage: status === Status.FAILED && i === pickle.steps.length - 1 ? result?.message : undefined,
  }));

  eventBus.emit('scenario:end', {
    name: pickle.name,
    feature: featureName,
    status,
    durationMs,
    errorMessage: result?.message,
    screenshotPath,
    videoPath,
    tracePath,
    harPath,
    currentUrl,
    tags: pickle.tags.map((t) => t.name),
    steps,
    startedAt: new Date(startedMs).toISOString(),
    finishedAt: new Date(finishedMs).toISOString(),
  });

  scenarioStartTimes.delete(scenarioSlug);
  await pluginManager.afterScenario({ name: pickle.name, status });
});

