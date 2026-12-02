import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAdDiagnostic } from "./adDiagnostics.js";

test("normalizes a safe ad load event without user data", () => {
  assert.deepEqual(normalizeAdDiagnostic({
    placement: "lesson_interstitial",
    format: "interstitial",
    outcome: "load_success",
    userEmail: "private@example.com",
    userId: "abc-123"
  }), {
    placement: "lesson_interstitial",
    format: "interstitial",
    outcome: "load_success"
  });
});

test("sanitizes ad error codes and rejects unknown values", () => {
  assert.deepEqual(normalizeAdDiagnostic({
    placement: "home_banner",
    format: "banner",
    outcome: "load_failure",
    errorCode: "NETWORK/NO FILL"
  }), {
    placement: "home_banner",
    format: "banner",
    outcome: "load_failure",
    errorCode: "NETWORKNOFILL"
  });
  assert.equal(normalizeAdDiagnostic({ placement: "profile", format: "banner", outcome: "impression" }), null);
  assert.equal(normalizeAdDiagnostic({ placement: "home_banner", format: "video", outcome: "impression" }), null);
  assert.equal(normalizeAdDiagnostic({ placement: "home_banner", format: "banner", outcome: "user_clicked" }), null);
});
