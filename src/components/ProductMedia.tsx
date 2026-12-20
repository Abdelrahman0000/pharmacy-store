import { useState } from 'react';
import { productImage, PLACEHOLDER_IMAGE, resolveForm } from '../lib/dosage';
import { artVariant } from '../lib/variant';

type ProductMediaProps = {
  imageUrl: string | null;
  dosageForm: string;
  name: string;
  ratio?: 'square' | 'portrait' | 'wide';
  className?: string;
  priority?: boolean;
  seed?: number;
};

export function ProductMedia({ imageUrl, dosageForm, name, ratio = 'square', className, priority, seed }: ProductMediaProps) {
  const [source, setSource] = useState(() => productImage(imageUrl, dosageForm));
  const variant = seed === undefined ? null : artVariant(seed);

  return (
    <div
      className={`product-media product-media--${ratio}${variant ? ' product-media--art' : ''}${className ? ` ${className}` : ''}`}
      style={
        variant
          ? {
              ['--art-tint' as string]: variant.tint,
              ['--art-hue' as string]: `${variant.hue}deg`,
              ['--art-rotate' as string]: `${variant.rotate}deg`,
              ['--art-scale' as string]: `${variant.scale}`,
              ['--art-flip' as string]: `${variant.flip}`,
              ['--art-x' as string]: `${variant.shiftX}%`,
              ['--art-y' as string]: `${variant.shiftY}%`,
            }
          : undefined
      }
    >
      <img
        src={source}
        alt={name}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => {
          const formImage = resolveForm(dosageForm).image;
          if (source !== formImage) {
            setSource(formImage);
            return;
          }
          if (source !== PLACEHOLDER_IMAGE) {
            setSource(PLACEHOLDER_IMAGE);
          }
        }}
      />
    </div>
  );
}
