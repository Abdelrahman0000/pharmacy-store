import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { CatalogueEntry } from '../features/catalog/useCatalogue';
import { priceForBranch } from '../features/catalog/useCatalogue';
import { ProductMedia } from './ProductMedia';
import { productPhoto } from '../lib/productPhoto';
import { Price } from './Price';

type ProductCardProps = {
  entry: CatalogueEntry;
  branchId: number | null;
  onAdd?: (productId: number) => void;
  index?: number;
};

export function ProductCard({ entry, branchId, onAdd, index = 0 }: ProductCardProps) {
  const branchPrice = priceForBranch(entry, branchId);
  const price = branchPrice ?? entry.minPrice;

  return (
    <article className="product-card" style={{ ['--delay' as string]: `${Math.min(index, 8) * 45}ms` }}>
      <Link to={`/product/${entry.product.id}`} className="product-card__link">
        <ProductMedia
          imageUrl={productPhoto(entry.product)}
          dosageForm={entry.product.dosageForm}
          name={entry.product.name}
          ratio="square"
          seed={entry.product.id}
        />
        {entry.product.requiresPrescription ? <span className="product-card__flag">بوصفة طبية</span> : null}
        <div className="product-card__body">
          <p className="product-card__meta">
            <span>{entry.categoryLabel}</span>
            <span className="product-card__dot" aria-hidden="true" />
            <span>{entry.product.strength}</span>
          </p>
          <h3 className="product-card__name">{entry.product.name}</h3>
          <p className="product-card__maker">{entry.product.manufacturer}</p>
          <div className="product-card__price">
            <Price value={price} size="sm" from={branchPrice === null && price !== null} />
            {entry.offers.length > 1 && branchPrice === null ? (
              <span className="product-card__branches">{entry.offers.length} فروع</span>
            ) : null}
          </div>
        </div>
      </Link>
      {onAdd ? (
        <button
          type="button"
          className="product-card__add"
          onClick={() => onAdd(entry.product.id)}
          aria-label={`أضف ${entry.product.name} إلى السلة`}
        >
          <Plus size={16} strokeWidth={1.7} />
        </button>
      ) : null}
    </article>
  );
}
