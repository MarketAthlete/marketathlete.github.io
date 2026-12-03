/* Dates, written the long way so nobody has to guess which number is the month. */
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-02" becomes "2 December 2026". */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** 4028 seconds becomes "1 h 07 min"; 34 becomes "34 s". */
export function length(seconds: number): string {
  if (!seconds) return "";
  if (seconds < 90) return `${seconds} s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
}
