// Tiny typed API client that talks to our Express server via Vite's /api proxy.

import type { Answers, CreateResponseInput } from "./validation";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type CreateResponseResult = {
  id: string;
  submittedAt: string; // ISO
  message: string;
};

export type ResponseRow = {
  id: string;
  email: string;
  answers: Answers;
  submittedAt: string; // ISO
};

const BASE = "/api";

async function jsonFetch<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    // try to surface a server-provided message
    let msg = res.statusText || "Request failed";
    try {
      const data = (await res.json()) as { message?: string };
      if (data?.message) msg = data.message;
    } catch {
      /* ignore parse errors */
    }
    throw new ApiError(res.status, msg);
  }

  return (await res.json()) as T;
}

export async function createResponse(body: CreateResponseInput): Promise<CreateResponseResult> {
  return jsonFetch<CreateResponseResult>(`${BASE}/responses`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function getMyResponse(email: string): Promise<ResponseRow> {
  const url = new URL(`${BASE}/responses/me`, window.location.origin);
  url.searchParams.set("email", email);
  return jsonFetch<ResponseRow>(url.toString());
}
