export function toBanglaDigits(input: string | number): string {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function toIsoDateOnly(dateInput?: string | Date | null): string | null {
  if (!dateInput) return null;
  if (typeof dateInput === "string") {
    if (/^\d{4}-\d{2}-\d{2}/.test(dateInput)) {
      return dateInput.slice(0, 10);
    }
    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toISOString().slice(0, 10);
  }
  if (Number.isNaN(dateInput.getTime())) return null;
  return dateInput.toISOString().slice(0, 10);
}

export function parseIsoDate(isoDate: string): Date {
  const [yyyy, mm, dd] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(yyyy, (mm || 1) - 1, dd || 1);
}

export function formatIsoToDisplay(isoDate: string): string {
  const clean = isoDate.slice(0, 10);
  const parts = clean.split("-");
  if (parts.length !== 3) return clean;
  const [yyyy, mm, dd] = parts;
  return `${dd}/${mm}/${yyyy}`;
}

export function shiftIsoDate(isoDate: string, days: number): string {
  const d = parseIsoDate(isoDate);
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatBanglaFullDate(isoDate: string): string {
  const d = parseIsoDate(isoDate);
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

export function getDynamicProgramDays(
  startingDate?: string | Date | null,
  endingDate?: string | Date | null,
  fallbackIsoDate?: string
): {
  isoDate: string;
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

  const startIso =
    toIsoDateOnly(startingDate) || fallbackIsoDate || getTodayIsoDate();
  const endIso = toIsoDateOnly(endingDate);

  let totalDays = 40;
  if (endIso) {
    const startMs = parseIsoDate(startIso).getTime();
    const endMs = parseIsoDate(endIso).getTime();
    const diff = Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
    if (diff >= 1) {
      totalDays = Math.min(diff, 366);
    }
  }

  return Array.from({ length: totalDays }, (_, idx) => {
    const isoDate = shiftIsoDate(startIso, idx);
    const d = parseIsoDate(isoDate);
    return {
      isoDate,
      dayNumber: idx + 1,
      label: `${toBanglaDigits(d.getDate())} ${monthsBn[d.getMonth()]}`,
    };
  });
}
