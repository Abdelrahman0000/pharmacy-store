import { useState } from 'react';
import { productImage, PLACEHOLDER_IMAGE, resolveForm } from '../lib/dosage';

type ProductMediaProps = {
  imageUrl: string | null;
  dosageForm: string;
  name: string;
  ratio?: 'square' | 'portrait' | 'wide';
  className?: string;
  priority?: boolean;
};

export function ProductMedia({ imageUrl, dosageForm, name, ratio = 'square', className, priority }: ProductMediaProps) {
  const [source, setSource] = useState(() => productImage(imageUrl, dosageForm));

  return (
    <div className={`product-media product-media--${ratio}${className ? ` ${className}` : ''}`}>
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
