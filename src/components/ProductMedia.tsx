import { useState } from "react";
import { productImage, resolveForm } from "../lib/dosage";
import { artVariant } from "../lib/variant";

type ProductMediaProps = {
  imageUrl: string | null;
  dosageForm: string;
  name: string;
  ratio?: "square" | "portrait" | "wide";
  className?: string;
  priority?: boolean;
  seed?: number;
};

function monogram(name: string): string {
  const words = name
    .replace(/[\d٠-٩]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0);
  const letters = words.slice(0, 2).map((word) => Array.from(word)[0]);
  return letters.join("");
}

export function ProductMedia({
  imageUrl,
  dosageForm,
  name,
  ratio = "square",
  className,
  priority,
  seed,
}: ProductMediaProps) {
  const source = productImage(imageUrl, dosageForm);
  const form = resolveForm(dosageForm);
  const mark = monogram(name);
  const [failed, setFailed] = useState(false);
  const variant = seed === undefined ? null : artVariant(seed);

  return (
    <div
      className={`product-media product-media--${ratio}${variant ? " product-media--art" : ""}${failed ? " product-media--empty" : ""}${className ? ` ${className}` : ""}`}
      style={
        variant
          ? {
              ["--art-tint" as string]: variant.tint,
              ["--art-hue" as string]: `${variant.hue}deg`,
              ["--art-rotate" as string]: `${variant.rotate}deg`,
              ["--art-scale" as string]: `${variant.scale}`,
              ["--art-flip" as string]: `${variant.flip}`,
              ["--art-x" as string]: `${variant.shiftX}%`,
              ["--art-y" as string]: `${variant.shiftY}%`,
            }
          : undefined
      }
    >
      {failed ? (
        <div className="product-media__fallback">
          <span className="product-media__monogram">{mark}</span>
          <span className="product-media__form">{form.label}</span>
        </div>
      ) : (
        <>
          <img
            src={source}
            alt={name}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
          />
          <span className="product-media__mark" aria-hidden="true">
            {mark}
          </span>
        </>
      )}
    </div>
  );
}
