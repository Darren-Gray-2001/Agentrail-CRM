// GET /api/health → is the API up, and does it need a password? (No auth: reveals nothing else.)
import { json } from "../lib/http.mjs";

export default async () => json(200, { ok: true, passwordRequired: Boolean(process.env.APP_PASSWORD) });

export const config = { path: "/api/health" };
