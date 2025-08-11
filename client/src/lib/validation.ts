import { z, type ZodObject, type ZodRawShape, type ZodTypeAny } from "zod";
import { OPTIONS } from "../survey/definition";
import type { AnswerKey } from "../survey/definition";

/* ---------- derive unions from OPTIONS so UI and validation stay in sync ---------- */
type ValueOf<T extends readonly { value: string }[]> = T[number]["value"];
type AgeRange = ValueOf<typeof OPTIONS.ageRanges>;
type Mobility = ValueOf<typeof OPTIONS.mobility>;
type Chronic = ValueOf<typeof OPTIONS.chronic>;
type YesNo = ValueOf<typeof OPTIONS.yesNo>;
type YesNoUnsure = ValueOf<typeof OPTIONS.yesNoUnsure>;
type Living = ValueOf<typeof OPTIONS.living>;
type Income = ValueOf<typeof OPTIONS.income>;
type Savings = ValueOf<typeof OPTIONS.savings>;

/* ------------------------------------ primitives --------------------------------- */
export const EmailSchema = z.string().email("Enter a valid email address");
export const ZipSchema = z.string().regex(/^\d{5}$/, "Enter a 5 digit ZIP code");

/* ---------------------------- full answers schema (client) ------------------------ */
export const AnswersSchema = z
  .object({
    // 1) Demographics & location
    age_range: z.custom<AgeRange>(
      (v) => typeof v === "string" && OPTIONS.ageRanges.some((o) => o.value === v),
      { message: "Select a valid age range" }
    ),
    zip: ZipSchema,

    // 2) Health status
    mobility: z.custom<Mobility>(
      (v) => typeof v === "string" && OPTIONS.mobility.some((o) => o.value === v),
      { message: "Select a valid mobility option" }
    ),
    chronic_conditions: z
      .array(
        z.custom<Chronic>(
          (v) => typeof v === "string" && OPTIONS.chronic.some((o) => o.value === v)
        )
      )
      .default([])
      .refine(
        (arr) => !(arr.includes("None") && arr.length > 1),
        '"None" cannot be combined with other conditions'
      ),
    primary_care_visits: z.coerce.number().int().min(0, "Must be at least 0").max(50, "Must be 50 or less"),

    // 3) Cognitive / family history
    fam_history_dementia: z.custom<YesNoUnsure>(
      (v) => typeof v === "string" && OPTIONS.yesNoUnsure.some((o) => o.value === v),
      { message: "Select an option" }
    ),

    // 4) Living & caregiver
    living_situation: z.custom<Living>(
      (v) => typeof v === "string" && OPTIONS.living.some((o) => o.value === v),
      { message: "Select a valid living situation" }
    ),
    caregiver_available: z.custom<YesNo>(
      (v) => typeof v === "string" && OPTIONS.yesNo.some((o) => o.value === v),
      { message: "Select Yes or No" }
    ),

    // 5) Financial readiness
    income_band: z.custom<Income>(
      (v) => typeof v === "string" && OPTIONS.income.some((o) => o.value === v),
      { message: "Select a valid income band" }
    ),
    savings_band: z.custom<Savings>(
      (v) => typeof v === "string" && OPTIONS.savings.some((o) => o.value === v),
      { message: "Select a valid savings band" }
    ),
    ltc_coverage: z.custom<YesNoUnsure>(
      (v) => typeof v === "string" && OPTIONS.yesNoUnsure.some((o) => o.value === v),
      { message: "Select an option" }
    ),
  })
  .strict();

export type Answers = z.infer<typeof AnswersSchema>;

/* ----------------------------- API payload for POST ------------------------------ */
export const CreateResponseSchema = z
  .object({
    email: EmailSchema,
    answers: AnswersSchema,
  })
  .strict();

export type CreateResponseInput = z.infer<typeof CreateResponseSchema>;

/* ---------------------- per-step schema without using `any` ---------------------- */
type AnswersRawShape = { [K in AnswerKey]: ZodTypeAny };
const AnswersObject = AnswersSchema as unknown as ZodObject<AnswersRawShape>;

export const makeStepSchema = (keys: readonly AnswerKey[]) => {
  const fullShape = AnswersObject.shape; // typed as AnswersRawShape
  const subset: Partial<AnswersRawShape> = {};
  keys.forEach((k) => {
    subset[k] = fullShape[k];
  });
  return z.object(subset as ZodRawShape);
};
