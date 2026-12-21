import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import { useBranch } from "../branch/BranchProvider";
import { useUi } from "../ui/UiProvider";

export function Hero() {
  const { branch } = useBranch();
  const { openBranchPrompt } = useUi();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    if (query.length === 0) {
      navigate("/products");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container container--wide hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">صيدلية Pharmora</p>
          <h1 id="hero-title" className="display hero__title">
            صيدليتك المفضلة
            <span className="hero__title-accent">في متناول يدك</span>
          </h1>
          <p className="lede hero__lede">
            أدوية ومستحضرات عناية يومية من فروع Pharmora، بأسعار واضحة لكل فرع،
            وتوصيل حسب منطقتك، وتصفح سهل يوصلك للي محتاجه بسرعة.
          </p>

          <form className="hero__search" role="search" onSubmit={submit}>
            <Search size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="ابحث عن دواء أو منتج عناية..."
              aria-label="ابحث عن دواء أو منتج عناية"
            />
            <button type="submit" className="btn btn--sm">
              بحث
            </button>
          </form>

          <div className="hero__actions">
            <Link to="/products" className="btn">
              تصفح المنتجات
              <ArrowLeft size={16} strokeWidth={1.8} />
            </Link>
            <Link to="/categories" className="btn btn--ghost">
              اكتشف الأقسام
            </Link>
          </div>

          <button
            type="button"
            className="hero__branch"
            onClick={openBranchPrompt}
          >
            <MapPin size={16} strokeWidth={1.8} />
            <span>
              <span className="hero__branch-label">فرعك الحالي</span>
              <strong>{branch ? branch.name : "اختر الفرع"}</strong>
            </span>
          </button>
        </div>

        <div className="hero__visual">
          <div className="hero__glow" aria-hidden="true" />
          <figure className="hero__frame">
            <img
              className="hero__image"
              src="/media/hero-products.webp"
              alt="منتجات Pharmora برندر ثلاثي الأبعاد: برطمان دوا وشريط أقراص وسيروم وكريم عناية وصندوق إسعاف"
              width={1200}
              height={944}
              loading="eager"
              decoding="async"
            />
          </figure>
          <div className="hero__card">
            <span className="hero__card-label">توصيل حسب منطقتك</span>
            <strong>الرسوم والمدة واضحة قبل تأكيد الطلب</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
