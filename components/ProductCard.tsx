"use client";

import Image from "next/image";
import { memo, useState } from "react";
import type { Product } from "../types/product";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function ProductCard({ product }: { product: Product }) {
  const [imageFailed, setImageFailed] = useState(false);
  const rate = product.rating.rate;
  const filledStars = Math.round(rate);
  const supportedImage = product.image.startsWith("https://fakestoreapi.com/img/");

  return (
    <article className="product-card" data-product-id={product.id}>
      <div className="product-image">
        {!imageFailed && supportedImage ? (
          <Image
            src={product.image}
            alt={product.title}
            fill
            unoptimized
            sizes="(max-width: 479px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="image-fallback">Image unavailable</span>
        )}
      </div>
      <div className="product-details">
        <h2 className="product-title">{product.title}</h2>
        <p className="product-price">{currency.format(product.price)}</p>
        <p className="product-rating">
          <span className="stars" aria-hidden="true">
            {"★".repeat(filledStars)}<span className="star-empty">{"★".repeat(5 - filledStars)}</span>
          </span>
          <span className="rating-value" aria-hidden="true">
            {rate.toFixed(1)} <span className="rating-count">({product.rating.count})</span>
          </span>
          <span className="sr-only">{rate.toFixed(1)} out of 5 stars; {product.rating.count} customer ratings</span>
        </p>
        {/* Cart behavior is intentionally out of scope; keep button present and accessible. */}
        <button type="button" className="cart-button" disabled aria-label={`Add ${product.title} to cart (not implemented)`}>
          Add to Cart
        </button>
      </div>
    </article>
  );
}

export default memo(ProductCard);
