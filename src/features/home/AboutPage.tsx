import { useBranch } from "../branch/BranchProvider";
import { ContentPage, type ContentBlock } from "./ContentPage";

export function AboutPage() {
  const { branches } = useBranch();
  const active = branches.filter((branch) => branch.isActive);

  const blocks: ContentBlock[] = [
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
        "التوصيل بيتحسب من منطقة عنوانك وخدمة الفرع، والدفع نقدًا عند الاستلام.",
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
      body: ["كل فرع بيظهر بعنوانه، والكتالوج والأسعار اللي بتشوفهم بيتحددوا من الفرع اللي تختاره إنت."],
      image: "/media/about-branch.webp",
      alt: "رندر ثلاثي الأبعاد لواجهة فرع صيدلية",
      extra:
        active.length > 0 ? (
          <ul className="about-branches">
            {active.map((branch) => (
              <li key={branch.id}>
                <span className="about-branches__name">{branch.name}</span>
                <span className="about-branches__address">{branch.address}</span>
              </li>
            ))}
          </ul>
        ) : null,
    },
  ];

  return (
    <ContentPage
      crumb="عن Pharmora"
      eyebrow="عن Pharmora"
      title="صيدلية سلسلة فروع، بأسعار بتتغير بحسب الفرع"
      lead="الكتالوج مشترك، وكل فرع بيحدد سعره وتوافره. الصفحة دي بتشرح إزاي النظام شغال، وإزاي السعر والتوافر اللي بتشوفهم بيرجعوا لفرعك إنت."
      blocks={blocks}
      ctaText="ابدأ من الكتالوج، واختار فرعك عشان تشوف السعر والتوافر الحقيقي."
      ctaActions={[
        { to: "/products", label: "تصفّح المنتجات" },
        { to: "/offers", label: "فروق الأسعار بين الفروع", ghost: true },
      ]}
    />
  );
}
