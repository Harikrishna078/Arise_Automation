export class FrameworkError extends Error {
  constructor(
    message: string,
    public readonly context: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'FrameworkError';
  }
}

export class ErrorHandler {
  static wrap(err: unknown, context: Record<string, unknown> = {}): FrameworkError {
    const message = err instanceof Error ? err.message : String(err);
    return new FrameworkError(message, context);
  }
}
