import { describe, expect, it } from "vitest";
import { flow, resultNode, START } from "@/flow/content";
import { turnFor } from "@/flow/engine";

const nodes = [...flow.values()];

describe("conversation map", () => {
  it("only links to nodes that exist", () => {
    for (const node of nodes) {
      for (const target of [node.next, ...(node.options ?? []).map((option) => option.to)]) {
        if (target) expect(flow.has(target), `${node.id} → ${target}`).toBe(true);
      }
    }
    for (const id of Object.values(resultNode)) expect(flow.has(id)).toBe(true);
  });

  it("never leaves the person without a way forward", () => {
    for (const node of nodes) {
      const turn = turnFor(node.id);
      expect(turn.options.length > 0 || turn.awaitsMessage, node.id).toBe(true);
    }
  });

  it("can reach every node from the start", () => {
    const seen = new Set([START]);
    const queue = [START, ...Object.values(resultNode)];
    while (queue.length) {
      const node = flow.get(queue.shift()!)!;
      for (const target of [node.next, ...(node.options ?? []).map((option) => option.to)]) {
        if (target && !seen.has(target)) {
          seen.add(target);
          queue.push(target);
        }
      }
      seen.add(node.id);
    }
    expect([...flow.keys()].filter((id) => !seen.has(id))).toEqual([]);
  });

  it("fits WhatsApp limits: 3 buttons of 20 characters, or a list of up to 10 rows of 24", () => {
    for (const node of nodes) {
      const options = node.options ?? [];
      expect(options.length, node.id).toBeLessThanOrEqual(10);
      const max = options.length <= 3 ? 20 : 24;
      for (const option of options) expect(option.label.length, `${node.id}: ${option.label}`).toBeLessThanOrEqual(max);
    }
  });
});

describe("safety rules", () => {
  const allText = nodes.flatMap((node) => node.bubbles.map((bubble) => bubble.text)).join("\n");

  it("never tells anyone to pay, negotiate, or send more", () => {
    expect(allText).toContain("لا تدفعي");
    expect(allText).not.toMatch(/ادفعي له|فاوضيه|ابعتيله الصور/);
  });

  it("sends danger and minors straight to help", () => {
    const danger = turnFor(resultNode.danger)
      .bubbles.map((bubble) => bubble.text)
      .join(" ");
    expect(danger).toContain("100");
    const minor = turnFor("minor")
      .bubbles.map((bubble) => bubble.text)
      .join(" ");
    expect(minor).toContain("121");
  });

  it("points under-18s to Take It Down and adults to StopNCII", () => {
    expect(turnFor("images_minor").bubbles[0].text).toContain("Take It Down");
    expect(turnFor("images_adult").bubbles[0].text).toContain("StopNCII");
  });

  it("follows chained nodes into one turn", () => {
    const turn = turnFor("minor");
    expect(turn.bubbles.length).toBeGreaterThan(3);
    expect(turn.options.map((option) => option.to)).toContain("evidence");
  });

  it("falls back to the start for unknown ids", () => {
    expect(turnFor("does-not-exist").options).toEqual(turnFor(START).options);
  });
});
