// hooks/tanggal.ts
const bulan = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
];

export default function tanggal(input?: string | Date): string {
  let date: Date;

  if (!input) {
    date = new Date();
  } else if (typeof input === "string") {
    // Format: YYYY-MM-DD
    date = new Date(input);
  } else {
    date = input;
  }

  const d = date.getDate();
  const m = bulan[date.getMonth()];
  const y = date.getFullYear();

  return `${d} ${m} ${y}`;
}
