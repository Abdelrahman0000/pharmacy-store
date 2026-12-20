import { HeartHandshake, PackageCheck, ShieldCheck, Truck } from 'lucide-react';

const ITEMS = [
  {
    icon: ShieldCheck,
    title: 'أمان وموثوقية',
    body: 'منتجات من كتالوج الصيدلية، ببيانات دواء واضحة لكل صنف.',
  },
  {
    icon: Truck,
    title: 'توصيل مناسب حسب منطقتك',
    body: 'الرسوم ومدة التوصيل تُحسب من بيانات الفرع والمنطقة.',
  },
  {
    icon: HeartHandshake,
    title: 'دعم ومساعدة',
    body: 'فريق الفرع يتابع طلبك ويرد على استفساراتك.',
  },
  {
    icon: PackageCheck,
    title: 'منتجات متنوعة',
    body: 'أدوية ومكملات وعناية يومية في مكان واحد.',
  },
];

export function TrustStrip() {
  return (
    <section className="trust" aria-label="ما يميز Pharmora">
      <div className="container container--wide">
        <ul className="trust__list">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="trust__item">
                <span className="trust__icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.7} />
                </span>
                <div className="trust__text">
                  <h3 className="trust__title">{item.title}</h3>
                  <p className="trust__body">{item.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
