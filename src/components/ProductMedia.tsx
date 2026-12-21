import { useState } from "react";
import { resolveForm } from "../lib/dosage";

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
  return words.slice(0, 2).map((word) => Array.from(word)[0]).join("");
}

export function ProductMedia({
  imageUrl,
  dosageForm,
  name,
  ratio = "square",
  className,
}: ProductMediaProps) {
  const form = resolveForm(dosageForm);
  const [failed, setFailed] = useState(false);
  const mark = monogram(name);
  const hasPhoto = Boolean(imageUrl) && !failed;

  return (
    <div
      className={`product-media product-media--${ratio}${hasPhoto ? " product-media--photo" : " product-media--empty"}${className ? ` ${className}` : ""}`}
    >
      {hasPhoto ? (
        <img
          src={imageUrl ?? ""}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="product-media__fallback">
          <span className="product-media__monogram">{mark}</span>
          <span className="product-media__form">{form.label}</span>
        </div>
      )}
    </div>
  );
}
