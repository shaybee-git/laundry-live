const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
let counter = 0;

/** ULID-shaped IDs (26 chars) that are unique within one mock session. */
export function newId(): string {
  counter += 1;
  let time = Date.now();
  let head = '';
  for (let i = 0; i < 10; i += 1) {
    head = ALPHABET.charAt(time % 32) + head;
    time = Math.floor(time / 32);
  }
  let tail = '';
  let n = counter;
  for (let i = 0; i < 16; i += 1) {
    tail = ALPHABET.charAt(n % 32) + tail;
    n = Math.floor(n / 32);
  }
  return head + tail;
}

/** Fixed IDs for seed rows, so links like /order/<id> stay stable. */
export const seedId = (name: string): string =>
  `01JSEED${name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .padEnd(19, '0')}`.slice(0, 26);
