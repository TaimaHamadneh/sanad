import { describe, expect, it } from "vitest";
import { classifyByKeywords } from "@/flow/keywords";

describe("keyword fallback", () => {
  it.each([
    ["إذا ما بعتيلي 500 شيكل لبكرة رح أنشر صورك وأبعتها لأهلك", "blackmail"],
    ["مبروك! ربحتِ جائزة، اضغطي على الرابط وابعتيلي رمز التحقق", "scam"],
    ["والله بقتلك إذا شفتك", "danger"],
    ["بعرف وين ساكنة وبستناكي", "danger"],
    ["ليش ما بتردي علي يا حلوة", "harassment"],
    ["عندي صورك", "unclear"],
    ["مرحبا، كيفك؟ بدي أسأل عن الدوام بكرة", "none"],
  ])("%s → %s", (message, kind) => {
    expect(classifyByKeywords(message)).toBe(kind);
  });

  it("ignores diacritics and letter variants", () => {
    expect(classifyByKeywords("سَأنشُرُ صُوَرَكِ إذا لم تدفعي")).toBe("blackmail");
  });
});
