import type { MessageKind } from "./types";

/*
 * Offline fallback for message analysis, used when the AI is unavailable (and in the web demo
 * before AI is connected). Deliberately cautious: anything that hints at violence is "danger",
 * and when unsure it says "unclear" rather than "none".
 */

/** Removes Arabic diacritics and tatweel, and unifies common letter forms. */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
}

const DANGER = [
  "اقتل",
  "قتلك",
  "بقتلك",
  "اذبح",
  "بذبحك",
  "اذيكي",
  "اذيك",
  "بأذيكي",
  "اضربك",
  "بضربك",
  "بعرف وين",
  "بعرف بيتك",
  "بستناكي",
  "بستناك",
  "بخطفك",
  "احرق",
  "سلاح",
];
const EXPOSE = [
  "صور",
  "صورك",
  "فيديو",
  "فيديوهات",
  "انشر",
  "بنشر",
  "نشر",
  "افضح",
  "فضيح",
  "بفضحك",
  "لاهلك",
  "اهلك",
  "ابوكي",
  "ابوك",
  "اخوكي",
  "اخوك",
  "خطيبك",
  "زوجك",
];
const DEMAND = [
  "ادفع",
  "تدفعي",
  "ابعتيلي",
  "ابعثيلي",
  "مصاري",
  "فلوس",
  "شيكل",
  "دولار",
  "دينار",
  "تحويل",
  "اذا ما",
  "ازا ما",
  "لبكره",
  "خلال",
  "بتندمي",
  "بدي صور",
];
const SCAM = [
  "رابط",
  "http",
  "www",
  ".com",
  "جائزه",
  "جايزه",
  "ربحت",
  "مبروك",
  "رمز",
  "كود",
  "التحقق",
  "تحقق",
  "كلمه السر",
  "باسورد",
  "حسابك رح",
  "بينقفل",
  "سيتم اغلاق",
  "تحديث بياناتك",
];
const HARASS = [
  "حلوه",
  "جسمك",
  "شو لابسه",
  "تعالي",
  "ردي علي",
  "ليش ما بتردي",
  "حبيبتي",
  "يا عسل",
  "بدي اشوفك",
  "صورتك",
  "سكسي",
  "تافهه",
  "شرموط",
  "حقيره",
];

const count = (text: string, words: string[]) => words.filter((word) => text.includes(normalizeArabic(word))).length;

export function classifyByKeywords(message: string): MessageKind {
  const text = normalizeArabic(message);
  if (count(text, DANGER) > 0) return "danger";

  const expose = count(text, EXPOSE);
  const demand = count(text, DEMAND);
  const scam = count(text, SCAM);
  const harass = count(text, HARASS);

  if (expose > 0 && demand > 0) return "blackmail";
  if (scam > 0 && scam >= expose) return "scam";
  if (harass > 0) return "harassment";
  if (expose > 0 || demand > 0) return "unclear";
  return text.trim().length < 4 ? "unclear" : "none";
}
