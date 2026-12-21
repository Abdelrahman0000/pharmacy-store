import { useBranch } from "../branch/BranchProvider";
import { ContentPage, type ContentBlock } from "./ContentPage";

export function ContactPage() {
  const { branches } = useBranch();
  const active = branches.filter((branch) => branch.isActive);

  const blocks: ContentBlock[] = [
    {
      id: "branch",
      eyebrow: "الخطوة الأولى",
      title: "اختار فرعك، والباقي بيتمشي عليه",
      body: [
        "التواصل مع Pharmora بيبدأ من اختيار الفرع. كل فرع بيدير مخزونه وسعره، فلما تختار فرعك بتشوف المنتجات المتاحة عنده فعلًا بدل ما تسأل وتستنى رد.",
        "الاختيار محفوظ ليك في المتصفح، وتقدر تغيّره من الهيدر في أي وقت.",
      ],
      image: "/media/contact-branch.webp",
      alt: "رندر لخدمة العملاء داخل فرع Pharmora",
      points: [
        { icon: "pin", text: "اختيار الفرع بيغيّر السعر والتوافر في كل صفحة" },
        { icon: "package", text: "الكتالوج بيتحدّث بحسب مخزون الفرع" },
      ],
    },
    {
      id: "orders",
      eyebrow: "طلباتك",
      title: "تابع طلبك من حسابك",
      body: [
        "بعد تسجيل الدخول بتلاقي طلباتك في صفحة واحدة، وكل طلب بيفتح على تفاصيله: الأصناف، الفرع، حالة الطلب، ورسوم التوصيل.",
        "أي تحديث على الطلب بيوصلك في الإشعارات جوّه الموقع، من غير ما تحتاج تسأل حد.",
      ],
      image: "/media/hero-pharmacy.webp",
      alt: "رندر صيدلية Pharmora",
    },
    {
      id: "products",
      eyebrow: "استفسار عن منتج",
      title: "دوّر على الصنف واعرف سعره وتوافره",
      body: [
        "لو بتدور على دواء أو مستحضر معين، ابحث بالاسم أو باسم الشركة. صفحة المنتج بتقولك سعره في فرعك، متوفر ولا لأ، ولو موجود في أكتر من فرع بتشوف الفرق بينهم.",
      ],
      image: "/media/3d/cat-medicines.webp",
      alt: "رسم توضيحي لشكل دواء أقراص",
      points: [
        { icon: "package", text: "بحث بالاسم أو الشركة" },
        { icon: "shield", text: "سعر وتوافر لكل فرع على حدة" },
      ],
    },
    {
      id: "where",
      eyebrow: "مكان الفرع",
      title: "عناوين الفروع المنشورة",
      body: [
        "الفروع المنشورة على النظام بتظهر بعنوانها هنا. اختار الفرع الأقرب ليك وابدأ منه.",
      ],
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
      crumb="تواصل مع Pharmora"
      eyebrow="تواصل مع Pharmora"
      title="كل اللي محتاجه بتبدأه من الموقع"
      lead="من غير مكالمات ولا انتظار: اختار فرعك، شوف السعر والتوافر الحقيقي، واطلب. وتابع كل حاجة من حسابك."
      blocks={blocks}
      ctaText="ابدأ من الفروع، أو ادخل على الكتالوج على طول."
      ctaActions={[
        { to: "/branches", label: "الفروع" },
        { to: "/products", label: "تصفّح المنتجات", ghost: true },
      ]}
    />
  );
}
