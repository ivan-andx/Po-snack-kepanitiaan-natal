import type { Config } from "@netlify/functions";
import { desc, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { kenalan } from "../../db/schema.js";

const bool = (v: unknown) => (typeof v === "boolean" ? v : null);
const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const gen = (v: unknown) => (v === "cewe" || v === "cowo" ? v : null);

export default async (req: Request) => {
  if (req.method === "POST") {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Body tidak valid" }, { status: 400 });
    }
    const nama = str(body?.nama, 60);
    const pesanan = str(body?.pesanan, 500);
    const gender = gen(body?.gender);
    const id = Number.isInteger(body?.id) ? body.id : null;

    // Update an existing entry from the same chat session (e.g. adding the order later).
    if (id) {
      const set: Record<string, unknown> = {};
      if (nama) set.nama = nama;
      if (pesanan) set.pesanan = pesanan;
      if (Object.keys(set).length) {
        const [row] = await db.update(kenalan).set(set).where(eq(kenalan.id, id)).returning({ id: kenalan.id });
        if (row) return Response.json({ ok: true, id: row.id });
      }
    }

    if (!nama && !pesanan) return Response.json({ error: "Nama atau pesanan wajib diisi" }, { status: 400 });
    const [row] = await db
      .insert(kenalan)
      .values({ nama, gender, pesanan, jomblo: bool(body.jomblo), mauDikenalin: bool(body.mauDikenalin) })
      .returning({ id: kenalan.id });
    return Response.json({ ok: true, id: row.id }, { status: 201 });
  }

  if (req.method === "GET") {
    // The chat is open to everyone, but the History list needs a password.
    const key = process.env.ADMIN_KEY;
    const isAdmin = !!key && req.headers.get("x-admin-key") === key;
    const pass = process.env.HISTORY_PASSWORD;
    const given = req.headers.get("x-history-key");
    const canView = isAdmin || (!!pass && given === pass) || (!!key && given === key);
    if (!canView) {
      return Response.json({ error: "Password salah" }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }
    const rows = await db.select().from(kenalan).orderBy(desc(kenalan.createdAt)).limit(500);
    // Girls are promised their name stays secret: only Ivan (with the admin key) sees it.
    const out = isAdmin ? rows : rows.map((r) => (r.gender === "cewe" ? { ...r, nama: null } : r));
    return Response.json(out, { headers: { "Cache-Control": "no-store", "x-admin": isAdmin ? "1" : "0" } });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: "/api/kenalan" };
