import type { Metadata } from "next";
import data from "@/data/womancode.json";
import UniversePage from "@/components/UniversePage";
import Programmes from "@/components/Programmes";
import WomanCodeStories from "@/components/WomanCodeStories";
import Ambassadrices from "@/components/Ambassadrices";

export const metadata: Metadata = {
  title: data.meta.title,
  description: data.meta.description,
  alternates: { canonical: "/womancode" },
};

export default function WomanCodePage() {
  return (
    <UniversePage data={data}>
      <Programmes />
      <WomanCodeStories />
      <Ambassadrices />
    </UniversePage>
  );
}
