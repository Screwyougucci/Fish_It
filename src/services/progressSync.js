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

function firstRpcRow(data) {
  if (Array.isArray(data)) return data[0] || null;
  return data || null;
}

export async function loadDailyLessonUsage(userId) {
  if (!isSupabaseConfigured || !userId) return null;
  const { data, error } = await supabase.rpc("get_daily_lesson_usage");
  if (error) throw error;
  const row = firstRpcRow(data);
  if (!row) throw new Error("The daily lesson allowance could not be read.");
  return {
    date: row.daily_date,
    completedCount: Number(row.completed_count || 0),
    limit: Number(row.lesson_limit || 5),
    completedLessonIds: Array.isArray(row.completed_lesson_ids) ? row.completed_lesson_ids : []
  };
}

export async function recordDailyLessonCompletion(userId, lessonId) {
  if (!isSupabaseConfigured || !userId) {
    throw new Error("Sign in to use server-verified daily lesson tracking.");
  }
  const { data, error } = await supabase.rpc("complete_free_lesson", {
    p_lesson_id: lessonId
  });
  if (error) throw error;
  const row = firstRpcRow(data);
  if (!row) throw new Error("The lesson completion could not be verified.");
  return {
    allowed: Boolean(row.allowed),
    completedCount: Number(row.completed_count || 0),
    limit: Number(row.lesson_limit || 5),
    alreadyCounted: Boolean(row.already_counted),
    date: row.daily_date,
    completedLessonIds: Array.isArray(row.completed_lesson_ids) ? row.completed_lesson_ids : []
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
