import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { EmailSchema } from "../lib/validation";
import { useSurvey } from "../lib/store";
import { getMyResponse, ApiError } from "../lib/api";

const FormSchema = z.object({
  email: EmailSchema,
});
type FormData = z.infer<typeof FormSchema>;

export default function Start() {
  const navigate = useNavigate();
  const { email, setEmail, setSubmitted, resetAll } = useSurvey();
  const [inlineError, setInlineError] = React.useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: { email },
    mode: "onTouched",
  });

  React.useEffect(() => {
    if (email) setValue("email", email, { shouldValidate: true });
  }, [email, setValue]);

  const onSubmit = async (data: FormData) => {
    const entered = data.email.trim();
    setEmail(entered);
    setInlineError("");

    // Pre-check if this email already has a submission.
    try {
      await getMyResponse(entered);
      // 200 → exists already: go straight to review
      setSubmitted(true);
      navigate("/review");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        // 404 → no submission yet: proceed to survey
        navigate("/survey");
        return;
      }
      // Other errors (network/server): allow progress but surface a small note
      setInlineError("Could not check previous submissions. Continuing to survey.");
      navigate("/survey");
    }
  };

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Waterlily Survey</h1>
        <p className="text-sm text-slate-600">
          A short intake capturing demographic, health, and financial context.
        </p>
      </header>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email (one submission per email)
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              className="mt-1 w-full rounded-xl border px-3 py-2 outline-none ring-0 focus:border-slate-400"
              aria-invalid={Boolean(errors.email) || undefined}
              placeholder="you@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
            {inlineError && !errors.email && (
              <p className="mt-1 text-xs text-amber-700">{inlineError}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {isSubmitting ? "Checking…" : "Start survey"}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="text-sm text-slate-600 hover:underline"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
