import type { Metadata } from "next";
import data from "@/data/academie.json";
import UniversePage from "@/components/UniversePage";
import Formations from "@/components/Formations";

export const metadata: Metadata = {
  title: data.meta.title,
  description: data.meta.description,
  alternates: { canonical: "/academie" },
};

export default function AcademiePage() {
  return (
    <UniversePage data={data}>
      <Formations />
    </UniversePage>
  );
}
