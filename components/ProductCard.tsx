"use client";

import { useState } from "react";
import type { Product } from "@/types/product";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function ProductCard({ product, onAdd }: {
  product: Product;
  onAdd: (product: Product) => void;
}) {
  const [failedImage, setFailedImage] = useState(false);
  return (
    <article className="product-card" data-product-id={product.id}>
      <div className="product-image">
        {failedImage ? (
          <span className="image-fallback">Image unavailable</span>
        ) : (
          // External API supplies image URLs; plain img avoids remote-host setup.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.title} loading="lazy" decoding="async"
            onError={() => setFailedImage(true)} />
        )}
      </div>
      <h2>{product.title}</h2>
      <p className="price">{currency.format(product.price)}</p>
      <p className="rating" aria-label={`Rated ${product.rating.rate} out of 5 by ${product.rating.count} customers`}>
        <span className="star" aria-hidden="true">★</span> {product.rating.rate.toFixed(1)}
        <span className="review-count"> ({product.rating.count})</span>
      </p>
      <button className="add-button" type="button" onClick={() => onAdd(product)}
        aria-label={`Add to cart: ${product.title}`}>Add to Cart</button>
    </article>
  );
}
