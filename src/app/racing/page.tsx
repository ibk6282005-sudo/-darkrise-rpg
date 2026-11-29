import type { Metadata } from "next";
import RacingIntelligence from "./RacingIntelligence";

export const metadata: Metadata = {
  title: "Racing Intelligence | DarkRise",
  description: "AIによる競馬予想ダッシュボード",
};

export default function Page() {
  return <RacingIntelligence />;
}
