export const PROGRAM_START = new Date(2026, 11, 15); // 15 December 2026
export const PROGRAM_TOTAL_DAYS = 40;

export function formatDateKey(date: Date): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function parseDateKey(key: string): Date {
  const [dd, mm, yyyy] = key.split("/").map(Number);
  return new Date(yyyy, mm - 1, dd);
}

export function toBanglaDigits(input: string | number): string {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

export function getProgramDays(): {
  dateKey: string;
  dayNumber: number;
  label: string;
}[] {
  const monthsBn = [
    "জানু",
    "ফেব্রু",
    "মার্চ",
    "এপ্রিল",
    "মে",
    "জুন",
    "জুলাই",
    "আগস্ট",
    "সেপ্টে",
    "অক্টো",
    "নভে",
    "ডিসে",
  ];

  return Array.from({ length: PROGRAM_TOTAL_DAYS }, (_, idx) => {
    const d = new Date(PROGRAM_START);
    d.setDate(PROGRAM_START.getDate() + idx);
    return {
      dateKey: formatDateKey(d),
      dayNumber: idx + 1,
      label: `${toBanglaDigits(d.getDate())} ${monthsBn[d.getMonth()]}`,
    };
  });
}

export function formatBanglaFullDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const daysBn = [
    "রবিবার",
    "সোমবার",
    "মঙ্গলবার",
    "বুধবার",
    "বৃহস্পতিবার",
    "শুক্রবার",
    "শনিবার",
  ];
  const monthsBn = [
    "জানুয়ারি",
    "ফেব্রুয়ারি",
    "মার্চ",
    "এপ্রিল",
    "মে",
    "জুন",
    "জুলাই",
    "আগস্ট",
    "সেপ্টেম্বর",
    "অক্টোবর",
    "নভেম্বর",
    "ডিসেম্বর",
  ];

  return `${daysBn[d.getDay()]}, ${toBanglaDigits(d.getDate())} ${
    monthsBn[d.getMonth()]
  } ${toBanglaDigits(d.getFullYear())}`;
}
