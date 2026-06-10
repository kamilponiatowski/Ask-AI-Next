import Link from "next/link";

export default function NotFound() {
  return (
    <section className="error-state">
      <p className="eyebrow">404</p>
      <h1>This page does not exist.</h1>
      <p>Return to Ask AI and choose a source to analyze.</p>
      <Link className="button button-primary" href="/">
        Go home
      </Link>
    </section>
  );
}
