const IST_TIMEZONE = "Asia/Kolkata";
const MILLISECONDS_PER_DAY = 86400000;

// Convert a date into YYYY-MM-DD using Indian Standard Time.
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

// Convert YYYY-MM-DD into a comparable day number.
function getDayNumber(dateKey) {
  return Math.floor(
    Date.parse(`${dateKey}T00:00:00.000Z`) /
      MILLISECONDS_PER_DAY
  );
}

function calculateStreak(progressRecords) {
  const today = getDateKey(new Date());
  const todayNumber = getDayNumber(today);

  // Keep only valid completion dates, convert to IST date keys,
  // remove duplicates, and exclude future dates.
  const completedDates = [
    ...new Set(
      progressRecords
        .filter(
          (record) =>
            record.solvedAt &&
            !Number.isNaN(new Date(record.solvedAt).getTime())
        )
        .map((record) => getDateKey(new Date(record.solvedAt)))
        .filter((dateKey) => getDayNumber(dateKey) <= todayNumber)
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

  // Calculate the longest historical streak.
  for (let i = 1; i < completedDates.length; i++) {
    if (completedDates[i] === completedDates[i - 1] + 1) {
      streak++;
    } else {
      streak = 1;
    }

    longestStreak = Math.max(longestStreak, streak);
  }

  // Current streak remains active if the user solved today
  // or yesterday. Otherwise, it resets to zero.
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
