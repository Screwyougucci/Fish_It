import test from "node:test";
import assert from "node:assert/strict";
import { createProjectId, normalizeTechStack, validateProject, visibleProjectsForUser } from "./projects.js";

test("project IDs are UUID-shaped", () => {
  const id = createProjectId(() => 0.5);
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test("tech stack entries are trimmed, unique, and limited", () => {
  assert.deepEqual(normalizeTechStack("React, CSS, React, Node.js"), ["React", "CSS", "Node.js"]);
  assert.equal(normalizeTechStack(Array.from({ length: 14 }, (_, i) => "Tech" + i)).length, 12);
});

test("valid projects pass validation", () => {
  assert.equal(validateProject({ title: "My app", status: "idea", description: "", content: "" }).ok, true);
});

test("invalid titles, oversized content, and invalid statuses fail validation", () => {
  assert.equal(validateProject({ title: "No", status: "idea" }).ok, false);
  assert.equal(validateProject({ title: "Valid name", status: "idea", content: "x".repeat(20001) }).ok, false);
  assert.equal(validateProject({ title: "Valid name", status: "deleted" }).ok, false);
});

test("guest projects stay private to guest mode and account projects stay private to their owner", () => {
  const projects = [
    { id: "guest", ownerId: null },
    { id: "account-a", ownerId: "user-a" },
    { id: "account-b", ownerId: "user-b" }
  ];
  assert.deepEqual(visibleProjectsForUser(projects, null).map((item) => item.id), ["guest"]);
  assert.deepEqual(visibleProjectsForUser(projects, "user-a").map((item) => item.id), ["account-a"]);
  assert.deepEqual(visibleProjectsForUser(projects, "user-b").map((item) => item.id), ["account-b"]);
});
