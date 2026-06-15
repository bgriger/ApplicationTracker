// Converts a UTC ISO string to local "YYYY-MM-DDTHH:mm" for datetime-local inputs.
export function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}