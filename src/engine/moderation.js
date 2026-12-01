export const MODERATION_DECISIONS = Object.freeze(["published", "rejected", "removed"]);

export function canModerate(user) {
  return user?.app_metadata?.role === "moderator";
}

export function isAllowedModerationDecision(status) {
  return MODERATION_DECISIONS.includes(status);
}

export function canSeeForumPost(post, user) {
  if (!post) return false;
  if (post.status === "published") return true;
  if (canModerate(user)) return true;
  return post.status === "pending" && Boolean(user?.id) && post.user_id === user.id;
}
