import { isSupabaseConfigured, supabase } from "./supabase";

function requireProjectsBackend() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Project cloud sync needs the Supabase backend configured.");
  }
}

function toLocalProject(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    category: row.category || "Personal",
    techStack: row.tech_stack || [],
    status: row.status || "in_progress",
    content: row.content || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function loadUserProjects(userId) {
  requireProjectsBackend();
  if (!userId) throw new Error("Sign in to load cloud projects.");
  const { data, error } = await supabase.from("user_projects")
    .select("id,title,description,category,tech_stack,status,content,created_at,updated_at")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(toLocalProject);
}

export async function saveUserProjects(userId, projects) {
  requireProjectsBackend();
  if (!userId) throw new Error("Sign in to save cloud projects.");
  if (!Array.isArray(projects) || projects.length > 100) {
    throw new Error("A learner can save up to 100 projects.");
  }
  if (projects.length === 0) return;
  const rows = projects.map((project) => ({
    id: project.id,
    user_id: userId,
    title: project.title,
    description: project.description || "",
    category: project.category || "Personal",
    tech_stack: project.techStack || [],
    status: project.status || "in_progress",
    content: project.content || "",
    updated_at: new Date().toISOString()
  }));
  const { error } = await supabase.from("user_projects").upsert(rows, { onConflict: "id" });
  if (error) throw error;
}

export async function deleteUserProject(userId, projectId) {
  requireProjectsBackend();
  if (!userId) throw new Error("Sign in to delete a cloud project.");
  const { error } = await supabase.from("user_projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", userId);
  if (error) throw error;
}
