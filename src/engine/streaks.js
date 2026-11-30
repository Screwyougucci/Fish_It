export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDateKey(key, amount) {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return localDateKey(date);
}

export function recordLearningDay(progress, now = new Date()) {
  const today = localDateKey(now);
  const current = progress || { lastActiveDate: null, currentStreak: 0, longestStreak: 0, activityDates: [] };
  const dates = Array.isArray(current.activityDates) ? current.activityDates : [];
  if (current.lastActiveDate === today) return current;

  const yesterday = shiftDateKey(today, -1);
  const nextStreak = current.lastActiveDate === yesterday ? current.currentStreak + 1 : 1;
  return {
    lastActiveDate: today,
    currentStreak: nextStreak,
    longestStreak: Math.max(current.longestStreak || 0, nextStreak),
    activityDates: [...new Set([...dates, today])].slice(-365)
  };
}

export function hasLearnedToday(progress, now = new Date()) {
  return progress?.lastActiveDate === localDateKey(now);
}
