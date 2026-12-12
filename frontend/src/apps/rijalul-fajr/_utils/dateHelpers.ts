export function toBanglaDigits(input: string | number): string {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

export function toArabicDigits(input: string | number): string {
  const map = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

const HIJRI_MONTHS_BN = [
  "মুহররম",
  "সফর",
  "রবিউল আউয়াল",
  "রবিউস সানি",
  "জুমাদাল উলা",
  "জুমাদাস সানি",
  "রজব",
  "শাবান",
  "রমজান",
  "শাওয়াল",
  "জিলকদ",
  "জিলহজ",
];

const HIJRI_MONTHS_EN = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
];

const HIJRI_MONTHS_AR = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الثاني",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];

export function getHijriDateParts(
  isoDate: string,
): { day: number; month: number; year: number } | null {
  const clean = isoDate.slice(0, 10);
  const [yyyy, mm, dd] = clean.split("-").map(Number);
  if (!yyyy || !mm || !dd) return null;

  const utcDate = new Date(Date.UTC(yyyy, mm - 1, dd, 12, 0, 0));
  if (Number.isNaN(utcDate.getTime())) return null;

  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).formatToParts(utcDate);

    const day = Number(parts.find((p) => p.type === "day")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const year = Number(parts.find((p) => p.type === "year")?.value);

    if (!day || !month || !year) return null;
    return { day, month, year };
  } catch {
    return null;
  }
}

export function formatHijriBanglaDate(isoDate: string): string {
  const parts = getHijriDateParts(isoDate);
  if (!parts) return "";
  const monthName = HIJRI_MONTHS_BN[parts.month - 1] ?? "";
  return `${toBanglaDigits(parts.day)} ${monthName} ${toBanglaDigits(parts.year)} হিজরি`;
}

export function formatHijriEnglishDate(isoDate: string): string {
  const parts = getHijriDateParts(isoDate);
  if (!parts) return "";
  const monthName = HIJRI_MONTHS_EN[parts.month - 1] ?? "";
  return `${parts.day} ${monthName} ${parts.year} AH`;
}

export function formatHijriArabicDate(isoDate: string): string {
  const parts = getHijriDateParts(isoDate);
  if (!parts) return "";
  const monthName = HIJRI_MONTHS_AR[parts.month - 1] ?? "";
  return `${toArabicDigits(parts.day)} ${monthName} ${toArabicDigits(parts.year)} هـ`;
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

export function formatEnglishFullDate(isoDate: string): string {
  const d = parseIsoDate(isoDate);
  const daysEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthsEn = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${daysEn[d.getDay()]}, ${d.getDate()} ${monthsEn[d.getMonth()]} ${d.getFullYear()}`;
}

export type AttendanceDateBounds = {
  startIso: string | null;
  endIso: string | null;
  todayIso: string;
  minDate: string | null;
  maxDate: string;
  isProgramNotStarted: boolean;
  isDateSelectable: (isoDate: string) => boolean;
  clampDate: (isoDate: string) => string;
};

export function getAttendanceDateBounds(
  startingDate?: string | Date | null,
  endingDate?: string | Date | null,
  todayOverride?: string,
): AttendanceDateBounds {
  const startIso = toIsoDateOnly(startingDate);
  const endIso = toIsoDateOnly(endingDate);
  const todayIso = todayOverride ?? getTodayIsoDate();

  const maxDate = endIso && endIso < todayIso ? endIso : todayIso;
  const isProgramNotStarted = Boolean(startIso && todayIso < startIso);

  const isDateSelectable = (isoDate: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
    if (startIso && isoDate < startIso) return false;
    if (endIso && isoDate > endIso) return false;
    if (isoDate > todayIso) return false;
    return true;
  };

  const clampDate = (isoDate: string): string => {
    if (isProgramNotStarted && startIso) {
      return startIso;
    }
    if (startIso && isoDate < startIso) return startIso;
    if (isoDate > maxDate) return maxDate;
    return isoDate;
  };

  return {
    startIso,
    endIso,
    todayIso,
    minDate: startIso,
    maxDate,
    isProgramNotStarted,
    isDateSelectable,
    clampDate,
  };
}
