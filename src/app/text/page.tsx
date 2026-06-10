import type { Metadata } from "next";
import { TextWorkspace } from "@/features/text/text-workspace";

export const metadata: Metadata = {
  title: "Text",
};

export default function TextPage() {
  return <TextWorkspace />;
}
