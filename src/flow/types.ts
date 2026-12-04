/**
 * Sanad conversation model, shared by every channel (web now, WhatsApp next).
 *
 * The conversation is stateless: each option carries the id of the node it leads to, so no
 * channel ever needs to store who said what. Free text is only ever treated as a message to
 * analyze, and is never kept.
 */

export type NodeId = string;

export interface Bubble {
  text: string;
  /** "warn" for danger and red flags, "ok" for steps and good news. */
  tone?: "warn" | "ok";
}

export interface Option {
  label: string;
  to: NodeId;
  /** Shown in the danger color (emergency, wipe). */
  danger?: boolean;
}

export interface FlowNode {
  id: NodeId;
  bubbles: Bubble[];
  /**
   * Choices shown after the bubbles. WhatsApp limits: up to 3 options become reply buttons
   * (label ≤ 20 characters); 4 to 10 options become a list (label ≤ 24 characters).
   */
  options?: Option[];
  /** Continue straight into another node after these bubbles. */
  next?: NodeId;
  /** The next free text the person sends is a message to analyze. */
  awaitsMessage?: boolean;
  /** Ends the conversation and clears it on channels that can (web). */
  wipe?: boolean;
}

/** What the analysis of a suspicious message concluded. */
export type MessageKind = "danger" | "blackmail" | "scam" | "harassment" | "unclear" | "none";

/** One step of the conversation, ready for a channel to display. */
export interface Turn {
  bubbles: Bubble[];
  options: Option[];
  awaitsMessage: boolean;
  wipe: boolean;
}
