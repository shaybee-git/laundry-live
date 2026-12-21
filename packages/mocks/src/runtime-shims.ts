// MSW's WebSocket support, loaded with 'msw', declares `class … extends MessageEvent`
// and opens a `new BroadcastChannel(...)` at module load. Hermes (React Native) has
// Event and EventTarget but neither of those, so the in-app mock API failed to load.
// We never mock WebSockets; these minimal classes only let the module evaluate.
// MSW also calls `Headers#getSetCookie()` on every mocked response, which React
// Native's fetch polyfill lacks. Browsers and Node keep their own versions of all
// of these. Import this file before anything that imports 'msw'.

interface MessageEventInitLike extends EventInit {
  data?: unknown;
  origin?: string;
  lastEventId?: string;
}

if (typeof globalThis.MessageEvent === 'undefined' && typeof globalThis.Event === 'function') {
  class MessageEventShim extends Event {
    readonly data: unknown;
    readonly origin: string;
    readonly lastEventId: string;
    readonly source = null;
    readonly ports: readonly MessagePort[] = [];

    constructor(type: string, init: MessageEventInitLike = {}) {
      super(type, init);
      this.data = init.data;
      this.origin = init.origin ?? '';
      this.lastEventId = init.lastEventId ?? '';
    }
  }
  Object.defineProperty(globalThis, 'MessageEvent', {
    value: MessageEventShim,
    writable: true,
    configurable: true,
  });
}

if (
  typeof globalThis.BroadcastChannel === 'undefined' &&
  typeof globalThis.EventTarget === 'function'
) {
  /** One-tab channel: messages go nowhere, which is right for a single app process. */
  class BroadcastChannelShim extends EventTarget {
    onmessage: ((event: Event) => void) | null = null;
    onmessageerror: ((event: Event) => void) | null = null;

    constructor(readonly name: string) {
      super();
    }

    postMessage(_message: unknown): void {}

    close(): void {}
  }
  Object.defineProperty(globalThis, 'BroadcastChannel', {
    value: BroadcastChannelShim,
    writable: true,
    configurable: true,
  });
}

if (typeof Headers === 'function' && typeof Headers.prototype.getSetCookie !== 'function') {
  Object.defineProperty(Headers.prototype, 'getSetCookie', {
    value: function getSetCookie(this: Headers): string[] {
      const value = this.get('set-cookie');
      return value ? [value] : [];
    },
    writable: true,
    configurable: true,
  });
}

export {};
