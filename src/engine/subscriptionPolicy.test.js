import test from "node:test";
import assert from "node:assert/strict";
import { canUseProCheckout } from "./subscriptionPolicy.js";

test("only the adult age selection enables billing SDK configuration", () => {
  assert.equal(canUseProCheckout("adult"), true);
  assert.equal(canUseProCheckout("under13"), false);
  assert.equal(canUseProCheckout("teen"), false);
  assert.equal(canUseProCheckout("unspecified"), false);
  assert.equal(canUseProCheckout(null), false);
});
