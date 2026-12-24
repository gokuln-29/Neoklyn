// Legacy forms set nurture_ok for everyone. Require this version and timestamp too.
export const CONSENT_VERSION = "four-emails-v1";

export function nurtureConsent(value: unknown) {
  return value === true
    ? { nurture_ok: true, nurture_version: CONSENT_VERSION, nurture_opted_at: new Date().toISOString() }
    : { nurture_ok: false };
}

export function optedIn(meta: Record<string, unknown>) {
  return meta.nurture_ok === true && meta.nurture_version === CONSENT_VERSION &&
    typeof meta.nurture_opted_at === "string" && Number.isFinite(Date.parse(meta.nurture_opted_at));
}
