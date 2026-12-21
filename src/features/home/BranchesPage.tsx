import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { catalogApi } from "../../lib/endpoints";
import { useBranch } from "../branch/BranchProvider";
import { ContentPage, type ContentBlock } from "./ContentPage";
import type { DeliveryZone } from "../../types/api";

const NO_ZONES: DeliveryZone[] = [];

export function BranchesPage() {
  const { branches, selectBranch } = useBranch();
  const navigate = useNavigate();
  const active = branches.filter((branch) => branch.isActive);

  const zonesQuery = useQuery({
    queryKey: ["zones"],
    queryFn: catalogApi.zones,
    staleTime: 5 * 60_000,
  });
  const zones = zonesQuery.data ?? NO_ZONES;
  const areas = Array.from(
    new Set(zones.map((zone) => `${zone.city} - ${zone.name}`)),
  );

  const pick = (id: number) => {
    selectBranch(id);
    navigate("/products");
  };

  const blocks: ContentBlock[] = [
    {
      id: "list",
      eyebrow: "الفروع المنشورة",
      title:
        active.length > 0
          ? `${active.length} فروع، كل واحد بسعره ومخزونه`
          : "الفروع تُنشر من إدارة الصيدلية",
      body: [
        "دي الفروع اللي شغالة على النظام دلوقتي. كل فرع له مخزونه وسعره، فاختار الفرع الأقرب ليك عشان تشوف أرقامك الحقيقية.",
        "اختيارك بيتحفظ في المتصفح، فمش هتسأل عنه كل مرة، وتقدر تغيّره من الهيدر في أي وقت.",
      ],
      image: "/media/about-branch.webp",
      alt: "رندر ثلاثي الأبعاد لواجهة فرع صيدلية",
      extra:
        active.length > 0 ? (
          <ul className="content-branch-list">
            {active.map((branch) => (
              <li key={branch.id}>
                <div className="content-branch-list__text">
                  <span className="content-branch-list__name">{branch.name}</span>
                  <span className="content-branch-list__address">{branch.address}</span>
                </div>
                <span
                  className={`content-branch-list__tag${branch.deliveryEnabled ? " is-on" : ""}`}
                >
                  {branch.deliveryEnabled ? "توصيل متاح" : "استلام من الفرع"}
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm content-branch-list__pick"
                  onClick={() => pick(branch.id)}
                >
                  اطلب من الفرع ده
                  <ArrowLeft size={15} strokeWidth={1.9} />
                </button>
              </li>
            ))}
          </ul>
        ) : null,
    },
    {
      id: "pricing",
      eyebrow: "الأسعار",
      title: "نفس المنتج، سعر مختلف من فرع لفرع",
      body: [
        "الكتالوج واحد للكل، لكن كل فرع بيحدد سعر بيعه بنفسه. فالسعر اللي بتشوفه هو سعر فرعك، مش متوسط ولا سعر مقدّر.",
        "ولو منتج مالوش سعر في فرع، بيظهر إنه غير متاح هناك بدل ما يظهر برقم مش حقيقي.",
      ],
      image: "/media/campaign-delivery.webp",
      alt: "رندر لعملية توصيل طلبات Pharmora",
      points: [
        { icon: "pin", text: "السعر بيتحدد من الفرع المختار" },
        { icon: "package", text: "التوافر بيتحدد من مخزون نفس الفرع" },
      ],
    },
    {
      id: "coverage",
      eyebrow: "التوصيل",
      title: "مناطق التغطية المنشورة",
      body: [
        "التوصيل متاح داخل المناطق المسجّلة على النظام. الرسوم والمدة بيتحددوا من منطقة عنوانك والفرع اللي بيخدمها، وبيظهروا ليك قبل تأكيد الطلب.",
      ],
      image: "/media/3d/rider.webp",
      alt: "رندر لموصّل Pharmora",
      extra:
        areas.length > 0 ? (
          <ul className="content-zones">
            {areas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        ) : (
          <p className="about-section__body">
            مناطق التغطية بتتحدد وقت إدخال العنوان، وبتظهر ليك قبل تأكيد الطلب.
          </p>
        ),
    },
  ];

  return (
    <ContentPage
      crumb="الفروع"
      eyebrow="فروع Pharmora"
      title="الفروع اللي بتشتغل على النظام"
      lead="كل فرع بيحدد سعره وتوافره بنفسه. اختار فرعك من هنا، وكل رقم في الموقع هيبقى رقمه."
      blocks={blocks}
      ctaText="اختار فرعك وابدأ من الكتالوج."
      ctaActions={[
        { to: "/products", label: "تصفّح المنتجات" },
        { to: "/contact", label: "تواصل مع Pharmora", ghost: true },
      ]}
    />
  );
}
