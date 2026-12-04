import { flow, resultNode, START } from "./content";
import type { MessageKind, NodeId, Turn } from "./types";

/** Longest chain of `next` links followed in one turn (guards against loops). */
const MAX_CHAIN = 8;

/**
 * Builds the turn for a node: its bubbles plus any nodes it continues into, ending with the
 * last node's options. Unknown ids fall back to the start menu, so a stale button never breaks.
 */
export function turnFor(id: NodeId): Turn {
  const bubbles: Turn["bubbles"] = [];
  let node = flow.get(id) ?? flow.get(START)!;
  for (let step = 0; step < MAX_CHAIN; step += 1) {
    bubbles.push(...node.bubbles);
    const next = node.next ? flow.get(node.next) : undefined;
    if (!next) break;
    node = next;
  }
  return {
    bubbles,
    options: node.options ?? [],
    awaitsMessage: Boolean(node.awaitsMessage),
    wipe: Boolean(node.wipe),
  };
}

export function turnForAnalysis(kind: MessageKind): Turn {
  return turnFor(resultNode[kind]);
}
