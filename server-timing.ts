/**
 * Generic server timing helper.
 * Supply a union of string literal keys when instantiating to get
 * compile‑time safety for valid timing names.
 *
 * Example:
 *   const timings = new ServerTiming<'db' | 'render' | 'serialize'>();
 *   timings.start('db');
 *   // ...
 *   timings.stop('db');
 */
export class ServerTiming<T extends string> {
  private timings: Map<T, number> = new Map();

  /** Start a timer for the given name. */
  start(name: T) {
    this.timings.set(name, performance.now());
  }

  /**
   * Stop (end) the timer and log the duration. Returns the duration in ms
   * or undefined if the timer was not started.
   */
  stop(name: T): number | undefined {
    if (!this.timings.has(name)) return undefined;
    const started = this.timings.get(name)!;
    const duration = performance.now() - started;
    this.timings.set(name, duration);
    return duration;
  }

  toString(): string {
    return Array.from(this.timings.entries())
      .map(([name, duration]) => `${name};dur=${duration.toFixed(2)}`)
      .join(", ");
  }

  /** Reset (clear) all active timings. */
  reset() {
    this.timings.clear();
  }
}