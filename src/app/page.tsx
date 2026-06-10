import Link from "next/link";
import { FileText, ImageIcon, Mic2 } from "lucide-react";

const questionModes = [
  {
    href: "/text",
    title: "Written text",
    description: "Paste a passage, load a demo text, and ask focused questions.",
    icon: FileText,
  },
  {
    href: "/audio",
    title: "English speech",
    description: "Record or upload English speech and work from the transcript.",
    icon: Mic2,
  },
  {
    href: "/image",
    title: "An image",
    description: "Use a URL or choose a local image file to inspect.",
    icon: ImageIcon,
  },
] as const;

export default function HomePage() {
  return (
    <section className="home">
      <header className="home-header">
        <p className="eyebrow">Ask AI</p>
        <h1>Ask questions about</h1>
        <p>Choose the source that already matches what you have.</p>
      </header>

      <div className="mode-grid" aria-label="Question sources">
        {questionModes.map((mode) => {
          const Icon = mode.icon;

          return (
            <Link key={mode.href} href={mode.href} className="mode-card">
              <span className="mode-card-icon">
                <Icon aria-hidden="true" size={24} strokeWidth={1.8} />
              </span>
              <span className="mode-card-title">{mode.title}</span>
              <span className="mode-card-copy">{mode.description}</span>
              <span className="mode-card-action">Open</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
