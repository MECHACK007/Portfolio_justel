import type { Metadata } from "next";
import data from "@/data/lamuka.json";
import UniversePage from "@/components/UniversePage";

export const metadata: Metadata = {
  title: data.meta.title,
  description: data.meta.description,
  alternates: { canonical: "/lamuka" },
};

export default function LamukaPage() {
  return <UniversePage data={data} />;
}
