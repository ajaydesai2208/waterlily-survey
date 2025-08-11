// Survey definition and types (client-side)
// NOTE: Keys and option values MUST match the server Zod schema.

export type AnswerKey =
  | "age_range"
  | "zip"
  | "mobility"
  | "chronic_conditions"
  | "primary_care_visits"
  | "fam_history_dementia"
  | "living_situation"
  | "caregiver_available"
  | "income_band"
  | "savings_band"
  | "ltc_coverage";

export type QuestionType = "select" | "radio" | "checkbox" | "text" | "number" | "zip" | "email";

export type Option = { value: string; label: string };

export type Question = {
  key: AnswerKey;
  label: string;
  description?: string;
  type: QuestionType;
  required: boolean;
  options?: Option[]; // for select/radio/checkbox
  min?: number; // for number inputs
  max?: number; // for number inputs
  pattern?: RegExp; // for text/zip
};

export type Section = {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
};

export const OPTIONS = {
  ageRanges: [
    { value: "18_34", label: "18–34" },
    { value: "35_49", label: "35–49" },
    { value: "50_64", label: "50–64" },
    { value: "65_74", label: "65–74" },
    { value: "75_plus", label: "75+" },
  ],
  mobility: [
    { value: "Independent", label: "Independent" },
    { value: "Needs some assistance", label: "Needs some assistance" },
    { value: "Needs full assistance", label: "Needs full assistance" },
  ],
  chronic: [
    { value: "Diabetes", label: "Diabetes" },
    { value: "Heart disease", label: "Heart disease" },
    { value: "COPD", label: "COPD" },
    { value: "Arthritis", label: "Arthritis" },
    { value: "None", label: "None" },
  ],
  yesNo: [
    { value: "Yes", label: "Yes" },
    { value: "No", label: "No" },
  ],
  yesNoUnsure: [
    { value: "Yes", label: "Yes" },
    { value: "No", label: "No" },
    { value: "Unsure", label: "Unsure" },
  ],
  living: [
    { value: "Alone", label: "Alone" },
    { value: "With partner", label: "With partner" },
    { value: "With family", label: "With family" },
    { value: "Assisted living", label: "Assisted living" },
  ],
  income: [
    { value: "lt_50k", label: "< $50k" },
    { value: "50_100k", label: "$50k–$100k" },
    { value: "100_200k", label: "$100k–$200k" },
    { value: "gt_200k", label: ">$200k" },
  ],
  savings: [
    { value: "lt_25k", label: "< $25k" },
    { value: "25_100k", label: "$25k–$100k" },
    { value: "100_500k", label: "$100k–$500k" },
    { value: "gt_500k", label: ">$500k" },
  ],
} as const;

export const SECTIONS: Section[] = [
  {
    id: "demographics",
    title: "Demographics & Location",
    description: "Basic info to contextualize needs and costs.",
    questions: [
      {
        key: "age_range",
        label: "Age range",
        type: "select",
        required: true,
        options: OPTIONS.ageRanges,
      },
      {
        key: "zip",
        label: "ZIP code",
        description: "5 digits",
        type: "zip",
        required: true,
        pattern: /^\d{5}$/,
      },
    ],
  },
  {
    id: "health",
    title: "Health Status",
    description: "High-level snapshot of current health.",
    questions: [
      {
        key: "mobility",
        label: "Current mobility level",
        type: "radio",
        required: true,
        options: OPTIONS.mobility,
      },
      {
        key: "chronic_conditions",
        label: "Any diagnosed chronic conditions?",
        type: "checkbox",
        required: false,
        options: OPTIONS.chronic,
      },
      {
        key: "primary_care_visits",
        label: "Primary care visits in last 12 months",
        type: "number",
        required: true,
        min: 0,
        max: 50,
      },
    ],
  },
  {
    id: "cognitive",
    title: "Cognitive & Family History",
    questions: [
      {
        key: "fam_history_dementia",
        label: "Family history of dementia/Alzheimer’s?",
        type: "radio",
        required: true,
        options: OPTIONS.yesNoUnsure,
      },
    ],
  },
  {
    id: "living",
    title: "Living & Caregiver",
    questions: [
      {
        key: "living_situation",
        label: "Current living situation",
        type: "radio",
        required: true,
        options: OPTIONS.living,
      },
      {
        key: "caregiver_available",
        label: "Has an available caregiver (10+ hrs/week)?",
        type: "radio",
        required: true,
        options: OPTIONS.yesNo,
      },
    ],
  },
  {
    id: "finance",
    title: "Financial Readiness & Coverage",
    questions: [
      {
        key: "income_band",
        label: "Household income band",
        type: "select",
        required: true,
        options: OPTIONS.income,
      },
      {
        key: "savings_band",
        label: "Liquid savings band",
        type: "select",
        required: true,
        options: OPTIONS.savings,
      },
      {
        key: "ltc_coverage",
        label: "Any long-term care insurance or riders?",
        type: "radio",
        required: true,
        options: OPTIONS.yesNoUnsure,
      },
    ],
  },
];

// helpers
export const REQUIRED_KEYS: ReadonlyArray<AnswerKey> = SECTIONS.flatMap((s) =>
  s.questions.filter((q) => q.required).map((q) => q.key)
);

export const ALL_KEYS: ReadonlyArray<AnswerKey> = SECTIONS.flatMap((s) =>
  s.questions.map((q) => q.key)
);
