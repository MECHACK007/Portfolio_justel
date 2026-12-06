import type { MetadataRoute } from "next";
import { siteUrl } from "@/shared/profile";
import { getSectionItems } from "@/server/services/sections";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const expertise = await getSectionItems<{ slug: string }>("expertise");
  const ambassadrices = await getSectionItems<{ slug: string }>("ambassadrices");
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/conferences-formations`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/womancode`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/lamuka`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/academie`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/realisations`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/women-techmakers`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/allo-justel`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/masta`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/galerie`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/avis`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.5 },
    { url: `${siteUrl}/laisser-un-avis`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
    ...ambassadrices.map((a) => ({ url: `${siteUrl}/womancode/ambassadrices/${a.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...expertise.map((i) => ({ url: `${siteUrl}/expertise/${i.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
