/**
 * Writes docs/CONTENT_REVIEW.md: every message and choice in Sanad, for review by the partner
 * organization. Run: npm run content:export
 */
import { writeFileSync } from "node:fs";
import { flow } from "../src/flow/content.ts";

const lines: string[] = [
  "# سند: كل النصوص للمراجعة",
  "",
  "هاد الملف بيتولّد تلقائياً من `src/flow/content.ts`. للتعديل: عدّلوا النص هون بالملاحظات، ومنحدّث الكود.",
  "",
];
for (const node of flow.values()) {
  lines.push(`## ${node.id}`, "");
  for (const bubble of node.bubbles) {
    const mark = bubble.tone === "warn" ? "⚠️ " : bubble.tone === "ok" ? "✅ " : "";
    lines.push(`> ${mark}${bubble.text.replace(/\n/g, "  \n> ")}`, "");
  }
  if (node.awaitsMessage) lines.push("*(هون بتلصق البنت نص الرسالة للتحليل)*", "");
  if (node.next) lines.push(`↓ بيكمّل مباشرة إلى: \`${node.next}\``, "");
  for (const option of node.options ?? [])
    lines.push(`- [${option.label}] → \`${option.to}\`${option.danger ? " (خطر)" : ""}`);
  lines.push("", "**ملاحظات المراجِعة:**", "", "---", "");
}
writeFileSync(new URL("../docs/CONTENT_REVIEW.md", import.meta.url), lines.join("\n"));
console.log(`Exported ${flow.size} nodes.`);
