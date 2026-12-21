import { productPhotos } from "../data/productImages";

type PhotoSource = {
  id: number;
  imageUrl: string | null;
};

export function productPhoto(product: PhotoSource): string | null {
  if (product.imageUrl && product.imageUrl.trim().length > 0) {
    return product.imageUrl;
  }
  return productPhotos[product.id] ?? null;
}

export function productPhotoById(productId: number): string | null {
  return productPhotos[productId] ?? null;
}
