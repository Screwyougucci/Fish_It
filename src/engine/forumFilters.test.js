import test from "node:test";
import assert from "node:assert/strict";
import { assessForumContent } from "./forumFilters.js";

test("ordinary learning discussion publishes immediately", () => {
  const result = assessForumContent({ title: "How do CSS grids work?", body: "I am learning CSS Grid. What is a good way to make three responsive columns?" });
  assert.equal(result.ok, true);
  assert.equal(result.status, "published");
  assert.deepEqual(result.flags, []);
});

test("personal email addresses are sent to review", () => {
  const result = assessForumContent({ title: "Can someone help?", body: "Please contact coder@example.com about this lesson." });
  assert.equal(result.status, "pending");
  assert.ok(result.flags.includes("Possible personal email address"));
});

test("exposed-looking secrets are sent to review", () => {
  const result = assessForumContent({ title: "API configuration", body: "api_key=sk_test_123456789" });
  assert.equal(result.status, "pending");
});

test("excessive links and promotional spam are sent to review", () => {
  const links = "https://a.test https://b.test https://c.test https://d.test";
  const result = assessForumContent({ title: "Check this out", body: "free money " + links });
  assert.equal(result.status, "pending");
  assert.ok(result.flags.length >= 2);
});

test("invalid title and message lengths are rejected", () => {
  assert.equal(assessForumContent({ title: "No", body: "This message is long enough." }).ok, false);
  assert.equal(assessForumContent({ title: "Valid title", body: "Short" }).ok, false);
});

test("a normal security lesson discussion is not blocked just for mentioning passwords", () => {
  const result = assessForumContent({ title: "Password hashing question", body: "Why should a backend hash passwords instead of storing readable values?" });
  assert.equal(result.status, "published");
});

test("phone numbers and repeated-character spam are sent to moderator review", () => {
  const phone = assessForumContent({ title: "Please call me", body: "My number is 555-234-5678 for this account." });
  const repeated = assessForumContent({ title: "Look here", body: "aaaaaaaaaaaaaaa this is spam-like repeated text." });
  assert.equal(phone.status, "pending");
  assert.equal(repeated.status, "pending");
});
