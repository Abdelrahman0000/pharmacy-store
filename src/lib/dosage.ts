export type FormInfo = {
  key: string;
  label: string;
  image: string;
};

const FORMS: Array<FormInfo & { aliases: string[] }> = [
  { key: 'tablet', label: 'أقراص', image: '/media/cat-tablet.webp', aliases: ['tablet', 'tablets', 'tab', 'أقراص', 'قرص'] },
  {
    key: 'capsule',
    label: 'كبسولات',
    image: '/media/cat-capsule.webp',
    aliases: ['capsule', 'capsules', 'cap', 'كبسولات', 'كبسولة'],
  },
  {
    key: 'syrup',
    label: 'شراب ومحاليل',
    image: '/media/cat-syrup.webp',
    aliases: ['syrup', 'suspension', 'solution', 'oral solution', 'elixir', 'شراب', 'محلول'],
  },
  {
    key: 'cream',
    label: 'كريمات ومراهم',
    image: '/media/cat-cream.webp',
    aliases: ['cream', 'ointment', 'gel', 'lotion', 'كريم', 'مرهم', 'جل'],
  },
  {
    key: 'drops',
    label: 'قطرات',
    image: '/media/cat-drops.webp',
    aliases: ['drops', 'drop', 'eye drops', 'ear drops', 'nasal drops', 'قطرة', 'قطرات'],
  },
  {
    key: 'spray',
    label: 'بخاخات',
    image: '/media/cat-spray.webp',
    aliases: ['spray', 'inhaler', 'nasal spray', 'aerosol', 'بخاخ', 'سبراي'],
  },
  {
    key: 'injection',
    label: 'حقن',
    image: '/media/product-placeholder.webp',
    aliases: ['injection', 'vial', 'ampoule', 'ampule', 'syringe', 'حقن', 'أمبول'],
  },
  {
    key: 'suppository',
    label: 'لبوس',
    image: '/media/product-placeholder.webp',
    aliases: ['suppository', 'suppositories', 'لبوس'],
  },
  {
    key: 'powder',
    label: 'مساحيق وأكياس',
    image: '/media/product-placeholder.webp',
    aliases: ['powder', 'sachet', 'granules', 'مسحوق', 'أكياس'],
  },
  {
    key: 'shampoo',
    label: 'شامبو وغسول',
    image: '/media/product-placeholder.webp',
    aliases: ['shampoo', 'wash', 'cleanser', 'شامبو', 'غسول'],
  },
];

export const FALLBACK_FORM: FormInfo = {
  key: 'other',
  label: 'منتجات أخرى',
  image: '/media/product-placeholder.webp',
};

export const PLACEHOLDER_IMAGE = '/media/product-placeholder.webp';

export function resolveForm(form: string): FormInfo {
  const normalized = form.trim().toLowerCase();
  const match = FORMS.find((item) => item.aliases.some((alias) => normalized === alias));
  if (match) {
    return { key: match.key, label: match.label, image: match.image };
  }
  const partial = FORMS.find((item) => item.aliases.some((alias) => normalized.includes(alias)));
  if (partial) {
    return { key: partial.key, label: partial.label, image: partial.image };
  }
  return FALLBACK_FORM;
}

export function formLabel(form: string): string {
  return resolveForm(form).label;
}

export function formKey(form: string): string {
  return resolveForm(form).key;
}

export function productImage(imageUrl: string | null, _form?: string): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl;
  }
  return PLACEHOLDER_IMAGE;
}
