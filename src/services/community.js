import { isSupabaseConfigured, supabase } from "./supabase";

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
  const { error } = await supabase.from("forum_posts").insert({
    user_id: authData.user.id,
    title: title.trim(),
    body: body.trim(),
    track
  });
  if (error) throw error;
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
