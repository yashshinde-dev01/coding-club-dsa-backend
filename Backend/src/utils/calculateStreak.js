const IST_TIMEZONE = "Asia/Kolkata";

function getDateKey(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getDayNumber(dateKey) {
  return Math.floor(
    Date.parse(`${dateKey}T00:00:00.000Z`) / 86400000
  );
}

function calculateStreak(progressRecords) {
  const today = getDateKey(new Date());
  const todayNumber = getDayNumber(today);

  // Get unique calendar dates on which questions were solved.
  const completedDates = [
    ...new Set(
      progressRecords
        .map((record) => getDateKey(record.solvedAt))
    ),
  ]
    .map(getDayNumber)
    .sort((a, b) => a - b);

  if (completedDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
    };
  }

  let longestStreak = 1;
  let streak = 1;

  for (let i = 1; i < completedDates.length; i++) {
    if (completedDates[i] === completedDates[i - 1] + 1) {
      streak++;
    } else {
      streak = 1;
    }

    longestStreak = Math.max(longestStreak, streak);
  }

  // A streak remains active if the last completion was today
  // or yesterday. It resets after a full missed day.
  let currentStreak = 0;

  const lastCompletedDay = completedDates[completedDates.length - 1];

  if (lastCompletedDay >= todayNumber - 1) {
    currentStreak = 1;

    for (let i = completedDates.length - 2; i >= 0; i--) {
      if (completedDates[i] === completedDates[i + 1] - 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
  };
}

module.exports = calculateStreak;
