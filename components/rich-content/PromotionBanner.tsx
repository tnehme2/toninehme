export interface PromotionBannerProps {
  title: string;
  description: string;
}

export default function PromotionBanner({ title, description }: PromotionBannerProps) {
  return (
    <section className="promotion-banner" aria-label={title}>
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  );
}
