import { isSupabaseConfigured, supabase } from "./supabase";

export async function loadCloudProgress(userId) {
  if (!isSupabaseConfigured || !userId) return null;
  const { data, error } = await supabase
    .from("user_progress")
    .select("completed_lessons,current_streak,longest_streak,last_active_date,activity_dates,xp")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    completed: data.completed_lessons || {},
    xp: data.xp || 0,
    streak: {
      currentStreak: data.current_streak || 0,
      longestStreak: data.longest_streak || 0,
      lastActiveDate: data.last_active_date || null,
      activityDates: data.activity_dates || []
    }
  };
}

export async function saveCloudProgress(userId, state) {
  if (!isSupabaseConfigured || !userId) return;
  const streak = state.streak || {};
  const { error } = await supabase.from("user_progress").upsert({
    user_id: userId,
    completed_lessons: state.completed || {},
    current_streak: streak.currentStreak || 0,
    longest_streak: streak.longestStreak || 0,
    last_active_date: streak.lastActiveDate || null,
    activity_dates: streak.activityDates || [],
    xp: state.xp || 0,
    updated_at: new Date().toISOString()
  }, { onConflict: "user_id" });
  if (error) throw error;
}
