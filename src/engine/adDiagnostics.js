const ALLOWED_PLACEMENTS = new Set(["home_banner", "course_banner", "lesson_interstitial"]);
const ALLOWED_FORMATS = new Set(["banner", "interstitial"]);
const ALLOWED_OUTCOMES = new Set([
  "request_started",
  "consent_ready",
  "consent_denied",
  "load_success",
  "load_failure",
  "impression",
  "show_started",
  "show_closed",
  "show_failure"
]);

export function normalizeAdDiagnostic(event) {
  if (!event || !ALLOWED_PLACEMENTS.has(event.placement) ||
      !ALLOWED_FORMATS.has(event.format) || !ALLOWED_OUTCOMES.has(event.outcome)) {
    return null;
  }

  const errorCode = typeof event.errorCode === "string"
    ? event.errorCode.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40)
    : null;

  return {
    placement: event.placement,
    format: event.format,
    outcome: event.outcome,
    ...(errorCode ? { errorCode } : {})
  };
}
