import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { createDb, type Env } from "../db/index";
import { realms } from "../db/schema";
import { authMiddleware } from "../middleware/auth";
import { RealmDataSchema } from "@bitcove/shared";

type Variables = { userId: string; userEmail: string };

const app = new Hono<{ Bindings: Env; Variables: Variables }>();
app.use("*", authMiddleware);

const createRealmSchema = z.object({
  name: z.string().min(1).max(64),
  mapData: RealmDataSchema,
});

const updateRealmSchema = z.object({
  mapData: RealmDataSchema.optional(),
  onlyOwner: z.boolean().optional(),
  name: z.string().min(1).max(100).optional(),
});

app.get("/", async (c) => {
  const db = createDb(c.env);
  const userId = c.get("userId");

  const rows = await db
    .select({
      id: realms.id,
      shareId: realms.shareId,
      name: realms.name,
      onlyOwner: realms.onlyOwner,
      createdAt: realms.createdAt,
    })
    .from(realms)
    .where(eq(realms.ownerId, userId));

  return c.json(rows);
});

app.get("/:id", async (c) => {
  const db = createDb(c.env);
  const { id } = c.req.param();

  const [realm] = await db.select().from(realms).where(eq(realms.id, id)).limit(1);

  if (!realm) return c.json({ error: "Not found" }, 404);

  // Non-owners can fetch only if onlyOwner is false
  const userId = c.get("userId");
  if (realm.ownerId !== userId && realm.onlyOwner) {
    return c.json({ error: "Forbidden" }, 403);
  }

  return c.json(realm);
});

// Public lookup by share_id (used by play page)
app.get("/share/:shareId", async (c) => {
  const db = createDb(c.env);
  const { shareId } = c.req.param();

  const [realm] = await db.select().from(realms).where(eq(realms.shareId, shareId)).limit(1);

  if (!realm) return c.json({ error: "Not found" }, 404);

  const userId = c.get("userId");
  if (realm.ownerId !== userId && realm.onlyOwner) {
    return c.json({ error: "Forbidden" }, 403);
  }

  return c.json(realm);
});

app.post("/", zValidator("json", createRealmSchema), async (c) => {
  const db = createDb(c.env);
  const userId = c.get("userId");
  const { name, mapData } = c.req.valid("json");

  const id = crypto.randomUUID();
  const shareId = crypto.randomUUID().replace(/-/g, "").slice(0, 12);

  await db.insert(realms).values({
    id,
    ownerId: userId,
    shareId,
    name,
    mapData: JSON.stringify(mapData),
    onlyOwner: false,
  });

  return c.json({ id, shareId, name }, 201);
});

app.put("/:id", zValidator("json", updateRealmSchema), async (c) => {
  const db = createDb(c.env);
  const userId = c.get("userId");
  const { id } = c.req.param();
  const body = c.req.valid("json");

  const [existing] = await db
    .select({ ownerId: realms.ownerId })
    .from(realms)
    .where(and(eq(realms.id, id), eq(realms.ownerId, userId)))
    .limit(1);

  if (!existing) return c.json({ error: "Not found or forbidden" }, 404);

  const updates: Record<string, unknown> = {};
  if (body.mapData !== undefined) updates.mapData = JSON.stringify(body.mapData);
  if (body.onlyOwner !== undefined) updates.onlyOwner = body.onlyOwner;
  if (body.name !== undefined) updates.name = body.name;

  await db.update(realms).set(updates).where(eq(realms.id, id));

  return c.json({ ok: true });
});

app.post("/:id/share", async (c) => {
  const db = createDb(c.env);
  const userId = c.get("userId");
  const { id } = c.req.param();

  const [existing] = await db
    .select({ ownerId: realms.ownerId })
    .from(realms)
    .where(and(eq(realms.id, id), eq(realms.ownerId, userId)))
    .limit(1);

  if (!existing) return c.json({ error: "Not found or forbidden" }, 404);

  const newShareId = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  await db.update(realms).set({ shareId: newShareId }).where(eq(realms.id, id));

  return c.json({ shareId: newShareId });
});

app.delete("/:id", async (c) => {
  const db = createDb(c.env);
  const userId = c.get("userId");
  const { id } = c.req.param();

  const [existing] = await db
    .select({ ownerId: realms.ownerId })
    .from(realms)
    .where(and(eq(realms.id, id), eq(realms.ownerId, userId)))
    .limit(1);

  if (!existing) return c.json({ error: "Not found or forbidden" }, 404);

  await db.delete(realms).where(eq(realms.id, id));

  return c.json({ ok: true });
});

export default app;
