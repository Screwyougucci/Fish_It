export const PROJECT_STATUSES = Object.freeze(["idea", "in_progress", "completed"]);

export function createProjectId(random = Math.random) {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
    const value = Math.floor(random() * 16);
    return (character === "x" ? value : (value & 0x3) | 0x8).toString(16);
  });
}

export function normalizeTechStack(value) {
  const items = Array.isArray(value) ? value : String(value || "").split(",");
  return [...new Set(items.map((item) => String(item).trim()).filter(Boolean))].slice(0, 12);
}

export function validateProject(project) {
  const title = String(project?.title || "").trim();
  const description = String(project?.description || "").trim();
  const content = String(project?.content || "");
  if (title.length < 3 || title.length > 80) return { ok: false, message: "Project names must be 3–80 characters." };
  if (description.length > 500) return { ok: false, message: "Project descriptions must be 500 characters or fewer." };
  if (content.length > 20000) return { ok: false, message: "Project notes and code must be 20,000 characters or fewer." };
  if (!PROJECT_STATUSES.includes(project?.status)) return { ok: false, message: "Choose a valid project status." };
  return { ok: true };
}

export function visibleProjectsForUser(projects, userId) {
  if (!Array.isArray(projects)) return [];
  return projects.filter((project) => {
    if (project.ownerId) return Boolean(userId) && project.ownerId === userId;
    return !userId;
  });
}
