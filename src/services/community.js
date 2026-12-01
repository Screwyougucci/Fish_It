import { isSupabaseConfigured, supabase } from "./supabase";
import { isAllowedModerationDecision } from "../engine/moderation";
import { assessForumContent } from "../engine/forumFilters";

export async function loadForumPosts(track = "all") {
  if (!isSupabaseConfigured) throw new Error("The community forum needs the Supabase backend configured.");
  let query = supabase.from("forum_posts")
    .select("id, title, body, track, status, created_at, profiles(username)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (track !== "all") query = query.eq("track", track);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createForumPost({ title, body, track }) {
  if (!isSupabaseConfigured) throw new Error("The community forum needs the Supabase backend configured.");
  const { data: authData } = await supabase.auth.getUser();
  if (!authData?.user) throw new Error("Sign in to publish a forum post.");
  const assessment = assessForumContent({ title, body });
  if (!assessment.ok) throw new Error(assessment.message);
  const { error } = await supabase.from("forum_posts").insert({
    user_id: authData.user.id,
    title: title.trim(),
    body: body.trim(),
    track,
    status: assessment.status
  });
  if (error) throw error;
  return assessment;
}

export async function reportForumPost(postId, reason) {
  if (!isSupabaseConfigured) throw new Error("The community forum needs the Supabase backend configured.");
  const { data: authData } = await supabase.auth.getUser();
  if (!authData?.user) throw new Error("Sign in to report a post.");
  const { error } = await supabase.from("forum_reports").insert({
    post_id: postId,
    reporter_id: authData.user.id,
    reason: reason.trim()
  });
  if (error) throw error;
}

export async function loadModerationQueue() {
  if (!isSupabaseConfigured) throw new Error("The community forum needs the Supabase backend configured.");
  const { data, error } = await supabase.from("forum_posts")
    .select("id, title, body, track, status, created_at, profiles(username)")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function loadForumReports() {
  if (!isSupabaseConfigured) throw new Error("The community forum needs the Supabase backend configured.");
  const { data, error } = await supabase.from("forum_reports")
    .select("id, reason, created_at, forum_posts!inner(id, title, body, status)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function reviewForumPost(postId, status, note = "") {
  if (!isSupabaseConfigured) throw new Error("The community forum needs the Supabase backend configured.");
  if (!isAllowedModerationDecision(status)) {
    throw new Error("Invalid moderation decision.");
  }
  const { data: authData } = await supabase.auth.getUser();
  if (!authData?.user) throw new Error("Sign in with a moderator account.");
  const { data, error } = await supabase.from("forum_posts").update({
    status,
    moderation_note: note.trim() || null,
    reviewed_by: authData.user.id,
    reviewed_at: new Date().toISOString()
  }).eq("id", postId).select("id").maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Moderator permission is required to review this post.");
}
