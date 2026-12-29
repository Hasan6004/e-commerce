export default function formatPrice(input: string | number): string {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const latinDigits = "0123456789";

  // 1) normalize to string
  let s = String(input).trim();
  if (!s) return "";

  // 2) convert Persian digits and Persian decimal separator to Latin
  for (let i = 0; i < 10; i++) {
    s = s.replace(new RegExp(persianDigits[i], "g"), latinDigits[i]);
  }
  s = s.replace(/٫/g, ".");

  // 3) remove everything except Latin digits and decimal dot
  s = s.replace(/[^0-9.]/g, "");
  if (!s) return "";

  // 4) separate integer and optional decimal part
  const [rawInt, ...rest] = s.split(".");
  const rawDec = rest.join("");

  const intPart = rawInt
    ? rawInt.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    : rawDec
      ? "0"
      : "";

  let formatted = rawDec ? `${intPart}.${rawDec}` : intPart;

  // 5) convert Latin digits back to Persian digits
  for (let i = 0; i < 10; i++) {
    formatted = formatted.replace(
      new RegExp(latinDigits[i], "g"),
      persianDigits[i],
    );
  }

  return formatted;
}
