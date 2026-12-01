import test from "node:test";
import assert from "node:assert/strict";
import { canModerate, canSeeForumPost, isAllowedModerationDecision } from "./moderation.js";

test("only trusted app metadata grants moderator access", () => {
  assert.equal(canModerate({ app_metadata: { role: "moderator" } }), true);
  assert.equal(canModerate({ user_metadata: { role: "moderator" } }), false);
  assert.equal(canModerate({ app_metadata: { role: "learner" } }), false);
  assert.equal(canModerate(null), false);
});

test("only supported moderation decisions are accepted", () => {
  assert.equal(isAllowedModerationDecision("published"), true);
  assert.equal(isAllowedModerationDecision("rejected"), true);
  assert.equal(isAllowedModerationDecision("removed"), true);
  assert.equal(isAllowedModerationDecision("pending"), false);\n  assert.equal(isAllowedModerationDecision("approved"), false);
  assert.equal(isAllowedModerationDecision("delete-everything"), false);
});

test("published posts are visible to learners", () => {
  assert.equal(canSeeForumPost({ status: "published", user_id: "author" }, { id: "reader" }), true);
});

test("pending posts are visible only to their author or a moderator", () => {
  const pending = { status: "pending", user_id: "author" };
  assert.equal(canSeeForumPost(pending, { id: "author" }), true);
  assert.equal(canSeeForumPost(pending, { id: "reader" }), false);
  assert.equal(canSeeForumPost(pending, { id: "reader", app_metadata: { role: "moderator" } }), true);
});

test("rejected and removed posts stay hidden from normal learners", () => {
  assert.equal(canSeeForumPost({ status: "rejected", user_id: "author" }, { id: "author" }), false);
  assert.equal(canSeeForumPost({ status: "removed", user_id: "author" }, { id: "author" }), false);
});
