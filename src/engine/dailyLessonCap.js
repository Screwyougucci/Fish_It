export function utcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export const FREE_DAILY_LESSON_LIMIT = 5;

export function getDailyLessonUsage(usage, dateKey) {
  if (!dateKey) throw new Error("A daily usage date is required.");
  if (usage?.date !== dateKey) {
    return { date: dateKey, completedLessonIds: [], completedCount: 0 };
  }

  const completedLessonIds = [...new Set(
    Array.isArray(usage.completedLessonIds)
      ? usage.completedLessonIds.filter((id) => typeof id === "string" && id.length > 0)
      : []
  )];

  return {
    date: dateKey,
    completedLessonIds,
    completedCount: completedLessonIds.length
  };
}

export function canCompleteFreeLesson(usage, lessonId, dateKey, limit = FREE_DAILY_LESSON_LIMIT) {
  if (typeof lessonId !== "string" || !lessonId.trim()) {
    return { allowed: false, reason: "invalid_lesson", usage: getDailyLessonUsage(usage, dateKey) };
  }

  const current = getDailyLessonUsage(usage, dateKey);
  if (current.completedLessonIds.includes(lessonId)) {
    return { allowed: true, reason: "already_counted", usage: current };
  }
  if (current.completedCount >= limit) {
    return { allowed: false, reason: "daily_limit", usage: current };
  }

  return {
    allowed: true,
    reason: "new_completion",
    usage: {
      ...current,
      completedLessonIds: [...current.completedLessonIds, lessonId],
      completedCount: current.completedCount + 1
    }
  };
}

export function getDailyLessonLimitMessage(count = FREE_DAILY_LESSON_LIMIT, limit = FREE_DAILY_LESSON_LIMIT) {
  return `You've completed ${Math.min(count, limit)} of ${limit} free lessons today. Your free lesson allowance refreshes daily.`;
}
