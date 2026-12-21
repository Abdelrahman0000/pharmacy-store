import { Link } from "react-router-dom";
import { MapPin, Package, ShieldCheck, Truck } from "lucide-react";
import { useBranch } from "../branch/BranchProvider";

type Section = {
  id: string;
  eyebrow: string;
  title: string;
  body: string[];
  image: string;
  alt: string;
  points?: { icon: "package" | "shield" | "truck" | "pin"; text: string }[];
};

const ICONS = {
  package: Package,
  shield: ShieldCheck,
  truck: Truck,
  pin: MapPin,
};

export function AboutPage() {
  const { branches } = useBranch();
  const active = branches.filter((branch) => branch.isActive);

  const sections: Section[] = [
    {
      id: "who",
      eyebrow: "مين إحنا",
      title: "سلسلة صيدليات تحت علامة واحدة",
      body: [
        "Pharmora صيدلية سلسلة فروع، مش مخزن واحد. الكتالوج مشترك بين الفروع، لكن كل فرع بيحدد سعره وتوافره بنفسه، لأن كل فرع بيخدم منطقة مختلفة وبيتعامل مع مخزون مختلف.",
        "الواجهة اللي بتشوفها مبنية على نفس النظام اللي الفروع بتشتغل بيه، فالسعر والتوافر اللي بيظهروا هنا هما اللي هيوصلك فعلاً.",
      ],
      image: "/media/hero-products.webp",
      alt: "منتجات Pharmora برندر ثلاثي الأبعاد",
    },
    {
      id: "idea",
      eyebrow: "الفكرة",
      title: "تعرف احتياجك، تختار فرعك، وتشوف السعر الحقيقي",
      body: [
        "الفكرة بسيطة: تعرف احتياجك، تختار فرعك، وتشوف السعر الحقيقي والتوافر قبل ما تطلب. مفيش أسعار مقدّرة ولا توافر مفترض.",
        "عشان كده أول حاجة بتتسأل عنها هي الفرع. بعدها كل رقم في الصفحة بيبقى رقم فرعك، وكل منتج بيقولك متوفر ولا لأ عنده.",
      ],
      image: "/media/3d/cat-medicines.webp",
      alt: "رسم توضيحي لشكل دواء أقراص من كتالوج Pharmora",
    },
    {
      id: "system",
      eyebrow: "اللي وراء النظام",
      title: "دفعات وتواريخ انتهاء ومخزون لكل فرع",
      body: [
        "وراء الواجهة نظام بيدير الدفعات وتواريخ الانتهاء ومخزون كل فرع، وبيحجز الكمية عند الطلب عشان آخر شريط مايتباعش مرتين.",
        "ولأن المخزون لكل فرع، منتج ممكن يكون متاح في فرع ومش متاح في فرع تاني — والواجهة بتقولك ده صريح بدل ما تخبّيه.",
      ],
      image: "/media/about-system.webp",
      alt: "رندر ثلاثي الأبعاد لصناديق تخزين دواء وعبوات",
      points: [
        { icon: "package", text: "حجز الكمية عند تأكيد الطلب" },
        { icon: "shield", text: "تواريخ انتهاء ودفعات مسجّلة لكل صنف" },
      ],
    },
    {
      id: "why",
      eyebrow: "المزايا",
      title: "أسعار فروع واضحة، وتوصيل داخل نطاق التغطية",
      body: [
        "السعر بيختلف بين الفروع، فبنعرض فروق الأسعار الحقيقية بدل خصومات مُعلنة. ولو منتج مالوش سعر في فرع، الواجهة بتقول إنه غير متاح بدل ما تفترض رقم.",
        "التوصيل بيتحسب من منطقة عنوانك وخدمة الفرع، والدفع نقدًا عند الاستلام في النسخة الحالية.",
      ],
      image: "/media/campaign-scooter.webp",
      alt: "سكوتر توصيل أخضر بصندوق طبي أبيض",
      points: [
        { icon: "truck", text: "خدمة توصيل بحسب المنطقة والفرع" },
        { icon: "shield", text: "دفع نقدي عند الاستلام" },
      ],
    },
    {
      id: "branches",
      eyebrow: "الفروع",
      title: active.length > 0 ? `${active.length} فروع منشورة على النظام` : "الفروع تُنشر من إدارة الصيدلية",
      body: [
        "كل فرع بيظهر بعنوانه الحقيقي، ومفيش مواعيد عمل أو أرقام تواصل معروضة لأن النظام ما بيوفرهاش لسه — وبنقول ده صريح بدل ما نخترعها.",
      ],
      image: "/media/about-branch.webp",
      alt: "رندر ثلاثي الأبعاد لواجهة فرع صيدلية",
    },
  ];

  return (
    <div className="page about-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">عن Pharmora</span>
        </nav>

        <header className="about-hero">
          <p className="eyebrow">عن Pharmora</p>
          <h1>صيدلية سلسلة فروع، بأسعار بتتغير بحسب الفرع</h1>
          <p className="about-hero__body">
            الكتالوج مشترك، وكل فرع بيحدد سعره وتوافره. الصفحة دي بتشرح النظام اللي وراء الواجهة، وإيه اللي
            متاح فعلًا وإيه اللي لسه مش موجود.
          </p>
        </header>

        <div className="about-sections">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className={`about-section${index % 2 === 1 ? " about-section--flip" : ""}`}
              aria-labelledby={`${section.id}-title`}
            >
              <div className="about-section__text">
                <p className="eyebrow">{section.eyebrow}</p>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="about-section__body">
                    {paragraph}
                  </p>
                ))}
                {section.points ? (
                  <ul className="about-section__points">
                    {section.points.map((point) => {
                      const Icon = ICONS[point.icon];
                      return (
                        <li key={point.text}>
                          <Icon size={15} strokeWidth={1.8} />
                          {point.text}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {section.id === "branches" && active.length > 0 ? (
                  <ul className="about-branches">
                    {active.map((branch) => (
                      <li key={branch.id}>
                        <span className="about-branches__name">{branch.name}</span>
                        <span className="about-branches__address">{branch.address}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <figure className="about-section__media">
                <img src={section.image} alt={section.alt} loading="lazy" decoding="async" />
              </figure>
            </section>
          ))}
        </div>

        <div className="about-cta">
          <p>ابدأ من الكتالوج، واختار فرعك عشان تشوف السعر والتوافر الحقيقي.</p>
          <div className="about-cta__actions">
            <Link to="/products" className="btn btn--sm">
              تصفّح المنتجات
            </Link>
            <Link to="/offers" className="btn btn--ghost btn--sm">
              فروق الأسعار بين الفروع
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
