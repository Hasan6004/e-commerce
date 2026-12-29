const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const LATIN_DIGITS = "0123456789";

function toLatin(str: string): string {
  let out = str;
  for (let i = 0; i < 10; i++) {
    out = out.replace(new RegExp(PERSIAN_DIGITS[i], "g"), LATIN_DIGITS[i]);
  }
  return out;
}

function toPersian(str: string): string {
  let out = str;
  for (let i = 0; i < 10; i++) {
    out = out.replace(new RegExp(LATIN_DIGITS[i], "g"), PERSIAN_DIGITS[i]);
  }
  return out;
}

/**
 * Formats a Jalali date string as `YYYY/MM/DD` in Persian digits.
 * When rendered with `dir="ltr"`, it displays Right-to-Left as Day / Month / Year.
 */
export default function formatPersianDate(date: string | undefined | null): string {
  if (!date) return "";
  const latin = toLatin(date.trim()).replaceAll("-", "/");
  const parts = latin.split("/").filter(Boolean);

  if (parts.length === 3) {
    let year = parts[0];
    const month = parts[1].padStart(2, "0");
    let day = parts[2];

    if (parts[2].length === 4 && parts[0].length <= 2) {
      day = parts[0].padStart(2, "0");
      year = parts[2];
    } else {
      day = parts[2].padStart(2, "0");
    }

    return toPersian(`${year}/${month}/${day}`);
  }

  return toPersian(date);
}
