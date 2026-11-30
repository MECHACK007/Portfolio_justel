"use server";

import "server-only";
import { and, asc, desc, eq, gt, lt } from "drizzle-orm";
import { getDb, t } from "@/server/db";
import { audit } from "@/server/services/audit";
import { refreshPublic } from "@/server/services/cache";
import { discardImages, formToItem, nextSectionOrder, SectionFormError, slugTaken, uniqueAutoSlug } from "@/server/services/sections";
import { idSchema } from "@/server/validators/content";
import { sectionById } from "@/shared/sections";
import { guard, run, type State } from "./guard";

function defOf(fd: FormData) {
  const def = sectionById(String(fd.get("section") ?? ""));
  if (!def) throw new Error("Rubrique inconnue");
  return def;
}

/** Ajout ou modification d'un élément d'une rubrique (champ « id » présent = modification). */
export async function saveSectionItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const def = defOf(fd);
    const rawId = String(fd.get("id") ?? "");
    const id = rawId ? idSchema.parse(rawId) : undefined;
    let parsed;
    try {
      parsed = await formToItem(def, fd);
    } catch (e) {
      if (e instanceof SectionFormError) return { error: e.message };
      throw e;
    }
    const { created, auto } = parsed;
    let { data } = parsed;
    // Modification : on conserve les données de l'élément que le formulaire ne gère pas (ex. action spéciale d'un lieu de la carte)
    if (id) {
      const [cur] = await getDb().select({ data: t.siteItems.data }).from(t.siteItems).where(and(eq(t.siteItems.id, id), eq(t.siteItems.section, def.id))).limit(1);
      if (cur) {
        const known = new Set(def.fields.map((f) => f.key));
        const extras = Object.fromEntries(Object.entries(JSON.parse(cur.data) as Record<string, unknown>).filter(([k]) => !known.has(k)));
        data = { ...extras, ...data };
        // Identifiant généré : on garde celui de l'élément à la modification (l'adresse publique ne change pas)
        const prev = JSON.parse(cur.data) as Record<string, unknown>;
        for (const k of auto) if (typeof prev[k] === "string" && prev[k]) data[k] = prev[k];
      }
    }
    for (const k of auto) if (!id || !(typeof data[k] === "string")) await uniqueAutoSlug(def, k, data, id);
    try {
      const clash = await slugTaken(def, data, id);
      if (clash) {
        await discardImages(created);
        return { error: `« ${clash} » est déjà utilisé par un autre élément.` };
      }
      const db = getDb();
      const publie = fd.get("publie") === "on";
      if (id) {
        await db.update(t.siteItems).set({ data: JSON.stringify(data), publie }).where(and(eq(t.siteItems.id, id), eq(t.siteItems.section, def.id)));
      } else {
        await db.insert(t.siteItems).values({ section: def.id, data: JSON.stringify(data), publie, ordre: await nextSectionOrder(def.id) });
      }
    } catch (e) {
      await discardImages(created); // pas d'image orpheline si l'enregistrement échoue
      throw e;
    }
    await audit(s.admin.id, id ? "rubrique_modification" : "rubrique_ajout", id ? `${def.label} #${id}` : def.label, ip);
    refreshPublic();
    return { ok: id ? "Modifications enregistrées." : "Élément ajouté." };
  });
}

export async function deleteSectionItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const def = defOf(fd);
    const id = idSchema.parse(fd.get("id"));
    await getDb().delete(t.siteItems).where(and(eq(t.siteItems.id, id), eq(t.siteItems.section, def.id)));
    await audit(s.admin.id, "rubrique_suppression", `${def.label} #${id}`, ip);
    refreshPublic();
    return { ok: "Supprimé." };
  });
}

/** Masquer / republier sans supprimer. */
export async function toggleSectionItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const def = defOf(fd);
    const id = idSchema.parse(fd.get("id"));
    const publie = fd.get("publie") === "1";
    await getDb().update(t.siteItems).set({ publie }).where(and(eq(t.siteItems.id, id), eq(t.siteItems.section, def.id)));
    await audit(s.admin.id, publie ? "rubrique_republie" : "rubrique_masque", `${def.label} #${id}`, ip);
    refreshPublic();
    return {};
  });
}

/** Monter / descendre : échange la position avec le voisin dans la même rubrique. */
export async function moveSectionItem(_p: State, fd: FormData): Promise<State> {
  return run(async () => {
    const { s, ip } = await guard(fd);
    const def = defOf(fd);
    const id = idSchema.parse(fd.get("id"));
    const up = fd.get("dir") === "up";
    const db = getDb();
    const [cur] = await db.select().from(t.siteItems).where(and(eq(t.siteItems.id, id), eq(t.siteItems.section, def.id))).limit(1);
    if (!cur) return { error: "Élément introuvable." };
    const [nb] = await db
      .select()
      .from(t.siteItems)
      .where(and(eq(t.siteItems.section, def.id), up ? lt(t.siteItems.ordre, cur.ordre) : gt(t.siteItems.ordre, cur.ordre)))
      .orderBy(up ? desc(t.siteItems.ordre) : asc(t.siteItems.ordre))
      .limit(1);
    if (!nb) return {};
    await db.update(t.siteItems).set({ ordre: nb.ordre }).where(eq(t.siteItems.id, cur.id));
    await db.update(t.siteItems).set({ ordre: cur.ordre }).where(eq(t.siteItems.id, nb.id));
    await audit(s.admin.id, "rubrique_ordre", `${def.label} #${id}`, ip);
    refreshPublic();
    return {};
  });
}
