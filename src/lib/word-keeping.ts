/**
 * Words joined by a hyphen (e.g. "Ex-Governadores") must stay on one line: the
 * browser would otherwise break them right after the hyphen. Long tokens are
 * left free to wrap so narrow screens never overflow.
 */
const HYPHENATED = /[^\s]*[-\u2013\u2014][^\s]*/;
const MAX_KEPT_TOKEN = 24;

export function shouldKeepWordTogether(token: string): boolean {
  if (!token || token.length > MAX_KEPT_TOKEN) return false;
  return HYPHENATED.test(token);
}
