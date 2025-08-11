import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SurveyProvider } from "./lib/store";
import Start from "./pages/Start";
import Survey from "./pages/Survey";
import Review from "./pages/Review";

export default function App() {
  return (
    <SurveyProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
          <div className="mx-auto max-w-3xl p-6">
            <Routes>
              <Route path="/" element={<Start />} />
              <Route path="/start" element={<Start />} />
              <Route path="/survey" element={<Survey />} />
              <Route path="/review" element={<Review />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </SurveyProvider>
  );
}
