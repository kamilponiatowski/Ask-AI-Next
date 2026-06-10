export function LoadingInline({ label }: { label: string }) {
  return (
    <div className="loading-inline" role="status" aria-live="polite">
      <span className="loading-dot" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
