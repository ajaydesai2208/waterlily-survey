import "dotenv/config";
import express from "express";
import cors from "cors";
import responsesRouter from "./routes/responses";

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(cors());
app.use(express.json());

// health check
app.get("/health", (_req, res) => res.status(200).json({ ok: true }));

// mount API
app.use("/api", responsesRouter);

// basic 404 + error handlers
app.use((_req, res) => res.status(404).json({ message: "Not found" }));
app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("[server] unhandled error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
);

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
