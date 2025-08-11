import { z } from "zod";

/**
 * NOTE: These enums/keys MUST match the client survey constants.
 * Keep the string values identical on both sides.
 */

// utility
export const EmailSchema = z.string().email("Enter a valid email address");
export const ZipSchema = z
  .string()
  .regex(/^\d{5}$/, "Enter a 5 digit ZIP code");

// simple enums
export const YesNo = z.enum(["Yes", "No"]);
export const YesNoUnsure = z.enum(["Yes", "No", "Unsure"]);

export const AgeRange = z.enum(["18_34", "35_49", "50_64", "65_74", "75_plus"]);
export const Mobility = z.enum([
  "Independent",
  "Needs some assistance",
  "Needs full assistance",
]);
export const ChronicCondition = z.enum([
  "Diabetes",
  "Heart disease",
  "COPD",
  "Arthritis",
  "None",
]);
export const LivingSituation = z.enum([
  "Alone",
  "With partner",
  "With family",
  "Assisted living",
]);
export const IncomeBand = z.enum(["lt_50k", "50_100k", "100_200k", "gt_200k"]);
export const SavingsBand = z.enum([
  "lt_25k",
  "25_100k",
  "100_500k",
  "gt_500k",
]);

// answers schema
export const AnswersSchema = z
  .object({
    // 1) Demographics & location
    age_range: AgeRange,
    zip: ZipSchema,

    // 2) Health status
    mobility: Mobility,
    chronic_conditions: z
      .array(ChronicCondition)
      .default([])
      .refine(
        (arr) => !(arr.includes("None") && arr.length > 1),
        '"None" cannot be combined with other conditions'
      ),
    primary_care_visits: z
      .coerce.number()
      .int()
      .min(0, "Must be at least 0")
      .max(50, "Must be 50 or less"),

    // 3) Cognitive / family history
    fam_history_dementia: YesNoUnsure,

    // 4) Living & caregiver
    living_situation: LivingSituation,
    caregiver_available: YesNo,

    // 5) Financial readiness
    income_band: IncomeBand,
    savings_band: SavingsBand,
    ltc_coverage: YesNoUnsure,
  })
  .strict();

// full payload for POST /api/responses
export const CreateResponseSchema = z
  .object({
    email: EmailSchema,
    answers: AnswersSchema,
  })
  .strict();

export type Answers = z.infer<typeof AnswersSchema>;
export type CreateResponseInput = z.infer<typeof CreateResponseSchema>;
