type Handler = (payload: Record<string, unknown>) => void;

export class EventBus {
  private readonly handlers = new Map<string, Handler[]>();

  on(event: string, handler: Handler): void {
    const list = this.handlers.get(event) ?? [];
    list.push(handler);
    this.handlers.set(event, list);
  }

  emit(event: string, payload: Record<string, unknown> = {}): void {
    for (const h of this.handlers.get(event) ?? []) {
      h(payload);
    }
  }
}

export const eventBus = new EventBus();
