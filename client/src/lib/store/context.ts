import { createContext, useContext } from "react";
import type { Answers } from "../validation";

export type PartialAnswers = Partial<Answers>;

export type SurveyState = {
  email: string;
  setEmail: (v: string) => void;

  draft: PartialAnswers;
  setDraft: (updater: (prev: PartialAnswers) => PartialAnswers) => void;

  submitted: boolean;
  setSubmitted: (v: boolean) => void;

  resetAll: () => void;
};

export const SurveyCtx = createContext<SurveyState | undefined>(undefined);

export const useSurvey = (): SurveyState => {
  const ctx = useContext(SurveyCtx);
  if (!ctx) throw new Error("useSurvey must be used within <SurveyProvider>");
  return ctx;
};
