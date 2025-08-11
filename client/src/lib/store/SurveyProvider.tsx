import React, { useMemo, useState } from "react";
import { SurveyCtx, type SurveyState, type PartialAnswers } from "./context";

export const SurveyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [email, setEmailState] = useState<string>("");
  const [draft, setDraftState] = useState<PartialAnswers>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const setEmail = (v: string) => setEmailState(v);
  const setDraft: SurveyState["setDraft"] = (updater) => setDraftState((prev) => updater(prev));
  const resetAll = () => {
    setEmailState("");
    setDraftState({});
    setSubmitted(false);
  };

  const value = useMemo<SurveyState>(
    () => ({ email, setEmail, draft, setDraft, submitted, setSubmitted, resetAll }),
    [email, draft, submitted]
  );

  return <SurveyCtx.Provider value={value}>{children}</SurveyCtx.Provider>;
};
