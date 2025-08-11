import type { AnswerKey } from "./definition";
import { SECTIONS } from "./definition";

/**
 * Each wizard step corresponds to one survey section.
 * We expose the step id, title, and the keys required on that step.
 */

export type Step = {
  id: string;
  title: string;
  description?: string;
  keys: readonly AnswerKey[];
};

export const STEPS: readonly Step[] = SECTIONS.map((s) => ({
  id: s.id,
  title: s.title,
  description: s.description,
  keys: s.questions.map((q) => q.key) as readonly AnswerKey[],
}));

export const totalSteps = STEPS.length;

/** All required keys across the whole survey (used by progress calc if needed) */
export const REQUIRED_KEYS_ALL: readonly AnswerKey[] = SECTIONS.flatMap((s) =>
  s.questions.filter((q) => q.required).map((q) => q.key)
) as readonly AnswerKey[];
