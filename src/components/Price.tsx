import { formatMoney } from '../lib/format';

type PriceProps = {
  value: number | string | null;
  size?: 'sm' | 'md' | 'lg';
  from?: boolean;
  suffix?: string;
};

export function Price({ value, size = 'md', from, suffix }: PriceProps) {
  if (value === null) {
    return <span className={`price price--${size} price--muted`}>غير متاح</span>;
  }

  return (
    <span className={`price price--${size}`}>
      {from ? <span className="price__prefix">من</span> : null}
      {formatMoney(value)}
      <span className="price__currency">{suffix ?? 'ج.م'}</span>
    </span>
  );
}
