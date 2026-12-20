const ITEMS = [
  { index: '01', title: 'منتجات موثوقة', body: 'كتالوج واحد تديره الصيدلية، ببيانات دواء واضحة.' },
  { index: '02', title: 'تجربة طلب سهلة', body: 'خطوات قليلة من السلة إلى تأكيد الطلب.' },
  { index: '03', title: 'خيارات توصيل مناسبة', body: 'خدمات ورسوم تُحسب بحسب المنطقة والفرع.' },
  { index: '04', title: 'دعم عند الحاجة', body: 'فريق الفرع يتابع طلبك حتى الاستلام.' },
];

export function TrustStrip() {
  return (
    <section className="trust" aria-label="ما يميز Pharmora">
      <div className="container container--wide">
        <ul className="trust__list">
          {ITEMS.map((item) => (
            <li key={item.index} className="trust__item">
              <span className="trust__index">{item.index}</span>
              <h3 className="trust__title">{item.title}</h3>
              <p className="trust__body">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
