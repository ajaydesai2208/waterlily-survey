import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { STEPS, totalSteps } from "../survey/steps";
import { SECTIONS } from "../survey/definition";
import type { Question } from "../survey/definition";
import { AnswersSchema, type Answers, CreateResponseSchema, makeStepSchema } from "../lib/validation";
import { useSurvey } from "../lib/store";
import { createResponse, ApiError } from "../lib/api";
import type { infer as zInfer } from "zod";

/**
 * Survey wizard:
 * - Validates only the fields on the current step.
 * - Persists partial answers in context.
 * - On final submit, validates the full payload and posts to the API.
 */

type StepSchema = ReturnType<typeof makeStepSchema>;
type StepValues = zInfer<StepSchema>;

export default function Survey() {
  const navigate = useNavigate();
  const { email, draft, setDraft, setSubmitted } = useSurvey();
  const [stepIndex, setStepIndex] = React.useState<number>(0);

  // Redirect if no email captured yet
  React.useEffect(() => {
    if (!email) navigate("/start", { replace: true });
  }, [email, navigate]);

  const step = STEPS[stepIndex];
  const schema = React.useMemo(() => makeStepSchema(step.keys), [step.keys]);

  // Defaults for current step from draft
  const defaultValues = React.useMemo(() => {
    const obj: Record<string, unknown> = {};
    step.keys.forEach((k) => {
      obj[k] = (draft as Record<string, unknown>)[k];
    });
    return obj as StepValues;
  }, [draft, step.keys]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StepValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onTouched",
  });

  const isLast = stepIndex === totalSteps - 1;
  const percent = Math.round(((stepIndex + 1) / totalSteps) * 100);

  const onPrev = () => setStepIndex((i) => Math.max(0, i - 1));

  const onNext = async (values: StepValues) => {
    // merge step values into draft
    setDraft((prev) => ({ ...prev, ...(values as Record<string, unknown>) }));

    if (!isLast) {
      setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
      return;
    }

    // Final submit: validate entire payload and POST
    const merged = { ...draft, ...(values as Record<string, unknown>) } as Partial<Answers>;
    const answers = AnswersSchema.parse(merged);
    const payload = CreateResponseSchema.parse({ email, answers });

    try {
      await createResponse(payload);
      setSubmitted(true);
      navigate("/review");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Already submitted for this email; allow viewing the existing submission
        setSubmitted(true);
        navigate("/review");
        return;
      }
      const msg = err instanceof Error ? err.message : "Submission failed";
      alert(msg);
    }
  };

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-2xl font-semibold">{SECTIONS[stepIndex].title}</h2>
        {SECTIONS[stepIndex].description && (
          <p className="text-sm text-slate-600">{SECTIONS[stepIndex].description}</p>
        )}
        <div className="mt-2">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
            <span>
              Step {stepIndex + 1} of {totalSteps}
            </span>
            <span>{percent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200" aria-hidden>
            <div className="h-2 bg-slate-900 transition-all" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </header>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <form key={step.id} onSubmit={handleSubmit(onNext)} noValidate className="space-y-6">
          {SECTIONS[stepIndex].questions.map((q) => (
            <Field key={q.key} q={q} register={register} errors={errors} />
          ))}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onPrev}
              disabled={stepIndex === 0}
              className="rounded-xl border px-4 py-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {isLast ? "Submit" : "Next"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

/* --------------------------------- Field renderer -------------------------------- */

type RegisterFn = ReturnType<typeof useForm<StepValues>>["register"];
type Errors = ReturnType<typeof useForm<StepValues>>["formState"]["errors"];

const Field: React.FC<{
  q: Question;
  register: RegisterFn;
  errors: Errors;
}> = ({ q, register, errors }) => {
  const name = q.key as keyof StepValues;
  const err = errors[name] as { message?: string } | undefined;

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">
        {q.label}
        {q.required ? <span className="ml-1 text-red-600">*</span> : null}
      </label>
      {q.description && <p className="text-xs text-slate-500">{q.description}</p>}

      <div className="mt-2">
        {q.type === "text" && (
          <input
            type="text"
            className="w-full rounded-xl border px-3 py-2 outline-none focus:border-slate-400"
            {...register(name)}
          />
        )}

        {q.type === "zip" && (
          <input
            type="text"
            inputMode="numeric"
            maxLength={5}
            className="w-full rounded-xl border px-3 py-2 outline-none focus:border-slate-400"
            {...register(name)}
          />
        )}

        {q.type === "number" && (
          <input
            type="number"
            min={q.min}
            max={q.max}
            className="w-full rounded-xl border px-3 py-2 outline-none focus:border-slate-400"
            {...register(name, { valueAsNumber: true })}
          />
        )}

        {q.type === "select" && (
          <select
            className="w-full rounded-xl border bg-white px-3 py-2 outline-none focus:border-slate-400"
            {...register(name)}
            defaultValue=""
          >
            <option value="" disabled>
              Select…
            </option>
            {q.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {q.type === "radio" && (
          <div className="space-y-1">
            {q.options?.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2">
                <input type="radio" value={opt.value} {...register(name)} />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}

        {q.type === "checkbox" && (
          <div className="space-y-1">
            {q.options?.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2">
                <input type="checkbox" value={opt.value} {...register(name)} />
                <span>{opt.label}</span>
              </label>
            ))}
            <p className="text-xs text-slate-500">Select all that apply.</p>
          </div>
        )}
      </div>

      {err?.message && <p className="mt-1 text-sm text-red-600">{err.message}</p>}
    </div>
  );
};
