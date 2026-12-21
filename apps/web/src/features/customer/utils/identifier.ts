import { Email, Password } from '@dhulai/contracts';
import { normalizePkMobile } from '@dhulai/utils';

/** "Ayesha@Example.com" → "ayesha@example.com", "0300 123 4567" → "+923001234567"; null if neither. */
export function toIdentifier(input: string): string | null {
  const text = input.trim();
  if (text.includes('@')) {
    const email = Email.safeParse(text);
    return email.success ? email.data : null;
  }
  return normalizePkMobile(text);
}

/** Lower-cased email, or null. */
export function toEmail(input: string): string | null {
  const email = Email.safeParse(input);
  return email.success ? email.data : null;
}

/** The same rule the server checks: 8+ characters with a letter and a number. */
export const isStrongPassword = (password: string): boolean => Password.safeParse(password).success;
