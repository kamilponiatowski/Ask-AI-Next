import type { Metadata } from "next";
import { ImageWorkspace } from "@/features/image/image-workspace";

export const metadata: Metadata = {
  title: "Image",
};

export default function ImagePage() {
  return <ImageWorkspace />;
}
