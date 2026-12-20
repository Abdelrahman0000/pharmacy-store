import type { CatalogueEntry } from '../features/catalog/useCatalogue';
import { ProductCard } from './ProductCard';

type ProductGridProps = {
  entries: CatalogueEntry[];
  branchId: number | null;
  onAdd?: (productId: number) => void;
  columns?: 3 | 4;
};

export function ProductGrid({ entries, branchId, onAdd, columns = 4 }: ProductGridProps) {
  return (
    <div className={`product-grid product-grid--${columns}`}>
      {entries.map((entry, index) => (
        <ProductCard key={entry.product.id} entry={entry} branchId={branchId} onAdd={onAdd} index={index} />
      ))}
    </div>
  );
}
