function getCurrentDay() {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

//   const startDate = new Date("2027-01-01T00:00:00Z");
const startDate = new Date("2026-12-21T00:00:00Z");
  const currentDate = new Date(`${today}T00:00:00Z`);

  const daysElapsed = Math.floor(
    (currentDate - startDate) / (1000 * 60 * 60 * 24)
  );

  return Math.max(0, Math.min(daysElapsed + 1, 50));
}

module.exports = getCurrentDay;