export function PromotionalBanner({ title, description }: {
  title: string;
  description: string;
}) {
  return (
    <aside className="promotion" aria-label={title}>
      <h2>{title}</h2>
      <p>{description}</p>
    </aside>
  );
}
