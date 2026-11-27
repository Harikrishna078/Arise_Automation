/** Normalize locator for Playwright (xpath, css, etc.). */
export function toPlaywrightLocator(locator: string): string {
  const trimmed = locator.trim();
  if (trimmed.startsWith('text=') || trimmed.startsWith('role=') || trimmed.startsWith('css=')) {
    return trimmed;
  }
  if (trimmed.startsWith('//') || trimmed.startsWith('(//')) {
    return `xpath=${trimmed}`;
  }
  return trimmed;
}
