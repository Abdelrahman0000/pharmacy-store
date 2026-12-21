const CATEGORY_ART: Record<string, string> = {
  'pain-relief': '/categories/pain-relief.svg',
  'antipyretic': '/categories/antipyretic.svg',
  'antibiotic': '/categories/antibiotic.svg',
  'colon': '/categories/colon.svg',
  'stomach': '/categories/stomach.svg',
  'cold-cough': '/categories/cold-cough.svg',
  'respiratory': '/categories/respiratory.svg',
  'allergy': '/categories/allergy.svg',
  'cardio': '/categories/cardio.svg',
  'diabetes': '/categories/diabetes.svg',
  'vitamins': '/categories/vitamins.svg',
  'skin-care': '/categories/skin-care.svg',
  'cosmetics': '/categories/cosmetics.svg',
  'hair-care': '/categories/hair-care.svg',
  'personal-care': '/categories/personal-care.svg',
  'oral-care': '/categories/oral-care.svg',
  'mother-baby': '/categories/mother-baby.svg',
  'eye-care': '/categories/eye-care.svg',
  'medical-supplies': '/categories/medical-supplies.svg',
};

export const DEFAULT_CATEGORY_ART = '/categories/medical-supplies.svg';

export function categoryArt(key: string, imageUrl?: string | null): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }

  return CATEGORY_ART[key] ?? DEFAULT_CATEGORY_ART;
}
