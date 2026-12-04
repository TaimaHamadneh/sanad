import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("greets and offers the main choices", async ({ page }) => {
  await page.goto("/");
  const log = page.getByRole("log");
  await expect(log).toContainText("أنا سند");
  await expect(page.getByRole("group", { name: "الخيارات" }).getByRole("button")).toHaveCount(7);
});

test("analyzes a blackmail message and leads to the 24-hour plan", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "وصلتني رسالة مشبوهة" }).click();
  await page.getByLabel("اكتبي أو الصقي نص الرسالة").fill("إذا ما بعتيلي 500 شيكل رح أنشر صورك لأهلك");
  await page.getByRole("button", { name: "إرسال" }).click();
  await expect(page.getByRole("log")).toContainText("مؤشرات ابتزاز");
  await page.getByRole("button", { name: "شو أعمل هلأ؟" }).click();
  await page.getByRole("button", { name: "لا" }).click();
  await page.getByRole("button", { name: "لا" }).click();
  await expect(page.getByRole("log")).toContainText("لا تدفعي أي مبلغ");
});

test("sends someone in danger to emergency numbers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "حدا بيهددني أو بيبتزني" }).click();
  await page.getByRole("button", { name: "آه، أنا بخطر" }).click();
  await expect(page.getByRole("log")).toContainText("100");
});

test("wipes the conversation on request", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "بدي أأمّن حساباتي" }).click();
  await page.getByRole("button", { name: "واتساب" }).click();
  await page.getByRole("button", { name: "خلصت" }).click();
  await page.getByRole("button", { name: "إنهاء وحذف المحادثة" }).click();
  await expect(page.getByRole("log")).toHaveText(/^سند: تم\. ما في أي إشي محفوظ عندي\.$/);
});

test("quick exit leaves the page without a way back", async ({ page }) => {
  await page.route("https://www.google.com/**", (route) =>
    route.fulfill({ body: "<title>Weather</title>", contentType: "text/html" }),
  );
  await page.goto("/");
  await page.getByRole("link", { name: "خروج سريع" }).click();
  await expect(page).toHaveURL(/google\.com/);
});

test("meets WCAG 2.2 AA", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("log")).toContainText("شو بتحبي نعمل؟");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
