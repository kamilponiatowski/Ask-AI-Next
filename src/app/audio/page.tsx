import type { Metadata } from "next";
import { AudioWorkspace } from "@/features/audio/audio-workspace";

export const metadata: Metadata = {
  title: "Audio",
};

export default function AudioPage() {
  return <AudioWorkspace />;
}
