import { Router } from "express";
import prisma from "../db";
import { Prisma } from "@prisma/client";
import { CreateResponseSchema, EmailSchema } from "../schemas/responseSchema";

const router = Router();

function isUniqueConstraintError(err: unknown): err is Prisma.PrismaClientKnownRequestError {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

// POST /api/responses - create one response per email
router.post("/responses", async (req, res) => {
  const parsed = CreateResponseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  const { email, answers } = parsed.data;

  try {
    const created = await prisma.response.create({
      data: { email, answers },
      select: { id: true, submittedAt: true },
    });
    return res.status(201).json({
      id: created.id,
      submittedAt: created.submittedAt,
      message: "Submission saved",
    });
  } catch (err: unknown) {
    if (isUniqueConstraintError(err)) {
      return res.status(409).json({ message: "A response already exists for this email." });
    }
    console.error("[POST /responses] error", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/responses/me?email=you@example.com - fetch current user's response
router.get("/responses/me", async (req, res) => {
  const email = req.query.email;
  const parsed = EmailSchema.safeParse(email);
  if (!parsed.success) {
    return res.status(400).json({ message: "Provide a valid email." });
  }

  try {
    const row = await prisma.response.findUnique({
      where: { email: parsed.data },
      select: { id: true, email: true, answers: true, submittedAt: true },
    });
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.status(200).json(row);
  } catch (err) {
    console.error("[GET /responses/me] error", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
