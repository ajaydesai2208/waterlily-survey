import React from "react";
import { useNavigate } from "react-router-dom";
import { getMyResponse, type ResponseRow } from "../lib/api";
import { useSurvey } from "../lib/store";
import { SECTIONS } from "../survey/definition";
import type { AnswerKey } from "../survey/definition";

export default function Review() {
  const navigate = useNavigate();
  const { email, resetAll } = useSurvey();

  const [row, setRow] = React.useState<ResponseRow | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string>("");

  // Redirect if no email
  React.useEffect(() => {
    if (!email) {
      navigate("/start", { replace: true });
      return;
    }
    (async () => {
      try {
        setLoading(true);
        const data = await getMyResponse(email);
        setRow(data);
        setError("");
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unable to load submission";
        setError(msg);
      } finally {
        setLoading(false);
      }
    })();
  }, [email, navigate]);

  if (!email) return null;

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h2 className="text-2xl font-semibold">Your submission</h2>
        <p className="text-sm text-slate-600">
          Read-only review. One submission per email.
        </p>
      </header>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        {loading && <p className="text-slate-700">Loading…</p>}

        {!loading && error && (
          <div className="space-y-3">
            <p className="text-red-600">
              {error === "Not found" || error.includes("404")
                ? "No submission found for this email."
                : error}
            </p>
            <div className="flex gap-3">
              <button
                className="rounded-xl border px-4 py-2 text-slate-700 hover:bg-slate-50"
                onClick={() => navigate("/survey")}
              >
                Go to survey
              </button>
              <button
                className="rounded-xl text-sm text-slate-600 hover:underline"
                onClick={() => {
                  resetAll();
                  navigate("/start");
                }}
              >
                Start over
              </button>
            </div>
          </div>
        )}

        {!loading && row && (
          <div className="space-y-6">
            <p className="text-sm text-slate-600">
              Submitted on {new Date(row.submittedAt).toLocaleString()} — {row.email}
            </p>

            <div className="space-y-6">
              {SECTIONS.map((section) => (
                <div key={section.id} className="space-y-3">
                  <h3 className="text-lg font-semibold">{section.title}</h3>
                  {section.description && (
                    <p className="text-sm text-slate-600">{section.description}</p>
                  )}
                  <div className="divide-y">
                    {section.questions.map((q) => (
                      <div key={q.key} className="py-3">
                        <div className="text-sm text-slate-500">{q.label}</div>
                        <div className="text-base">
                          {formatAnswer(q.key, row.answers[q.key as AnswerKey])}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                className="rounded-xl text-sm text-slate-600 hover:underline"
                onClick={() => {
                  resetAll();
                  navigate("/start");
                }}
              >
                Start new submission
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------ helpers ------------------------------ */

function formatAnswer(key: AnswerKey, value: unknown): string {
  // All values are strings, numbers, or string arrays based on our schema
  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return value.join(", ");
  }
  if (typeof value === "number") return String(value);
  if (typeof value === "string" && value.trim().length > 0) return value;
  return "—";
}
