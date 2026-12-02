const taskDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatTaskDate(date: string): string {
  return taskDateFormatter.format(new Date(date));
}

export function getUtcToday(): string {
  return new Date().toISOString().slice(0, 10);
}
