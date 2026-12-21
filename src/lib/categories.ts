const CATEGORY_ART: Record<string, string> = {
  'pain-relief': '/media/3d/cat-medicines.webp',
  antipyretic: '/media/3d/cat-medicines.webp',
  antibiotic: '/media/3d/cat-medicines.webp',
  colon: '/media/3d/cat-medicines.webp',
  stomach: '/media/3d/cat-medicines.webp',
  'cold-cough': '/media/3d/cat-medicines.webp',
  respiratory: '/media/3d/cat-devices.webp',
  allergy: '/media/3d/cat-medicines.webp',
  cardio: '/media/3d/cat-devices.webp',
  diabetes: '/media/3d/cat-devices.webp',
  vitamins: '/media/3d/cat-vitamins.webp',
  'skin-care': '/media/3d/cat-beauty.webp',
  cosmetics: '/media/3d/cat-beauty.webp',
  'hair-care': '/media/3d/cat-personal.webp',
  'personal-care': '/media/3d/cat-personal.webp',
  'oral-care': '/media/3d/cat-personal.webp',
  'mother-baby': '/media/3d/cat-baby.webp',
  'eye-care': '/media/3d/cat-personal.webp',
  'medical-supplies': '/media/3d/cat-devices.webp',
};

export const DEFAULT_CATEGORY_ART = '/media/3d/cat-personal.webp';

export function categoryArt(key: string, imageUrl?: string | null): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }

  return CATEGORY_ART[key] ?? DEFAULT_CATEGORY_ART;
}
