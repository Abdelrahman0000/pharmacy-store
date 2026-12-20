import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { catalogApi } from "../../lib/endpoints";
import { formatMoney, formatWindow } from "../../lib/format";
import { useBranch } from "../branch/BranchProvider";
import type { DeliveryZone } from "../../types/api";

const NO_ZONES: DeliveryZone[] = [];

export function DeliverySection() {
  const zonesQuery = useQuery({
    queryKey: ["zones"],
    queryFn: catalogApi.zones,
    staleTime: 5 * 60_000,
  });
  const zones = zonesQuery.data ?? NO_ZONES;
  const { selectBranch } = useBranch();
  const navigate = useNavigate();

  const governorates = useMemo(
    () => Array.from(new Set(zones.map((zone) => zone.governorate))),
    [zones],
  );
  const [governorate, setGovernorate] = useState("");
  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          zones
            .filter((zone) => zone.governorate === governorate)
            .map((zone) => zone.city),
        ),
      ),
    [zones, governorate],
  );
  const [city, setCity] = useState("");
  const cityZones = useMemo(
    () =>
      zones.filter(
        (zone) => zone.governorate === governorate && zone.city === city,
      ),
    [zones, governorate, city],
  );
  const [zoneId, setZoneId] = useState<number | null>(null);

  const ratesQuery = useQuery({
    queryKey: ["zone-rates", zoneId],
    queryFn: () => catalogApi.zoneRates(zoneId as number),
    enabled: zoneId !== null,
    staleTime: 60_000,
  });

  const branches = useMemo(() => {
    const rates = ratesQuery.data ?? [];
    const grouped = new Map<
      number,
      {
        id: number;
        name: string;
        address: string;
        minFee: number;
        window: string | null;
        services: number;
      }
    >();
    for (const rate of rates) {
      const current = grouped.get(rate.branchId);
      const fee = Number(rate.fee);
      if (!current) {
        grouped.set(rate.branchId, {
          id: rate.branchId,
          name: rate.branch?.name ?? "",
          address: rate.branch.address,
          minFee: fee,
          window: formatWindow(rate.minMinutes, rate.maxMinutes),
          services: 1,
        });
        continue;
      }
      current.minFee = Math.min(current.minFee, fee);
      current.services += 1;
      if (!current.window) {
        current.window = formatWindow(rate.minMinutes, rate.maxMinutes);
      }
    }
    return Array.from(grouped.values()).sort((a, b) => a.minFee - b.minFee);
  }, [ratesQuery.data]);

  return (
    <section
      id="services"
      className="section delivery"
      aria-labelledby="delivery-title"
    >
      <div className="container container--wide delivery__grid">
        <div className="delivery__copy">
          <p className="eyebrow">خدماتنا</p>
          <h2 id="delivery-title">توصيل يناسب منطقتك.</h2>
          <p className="muted">
            اختر منطقتك لتعرف الفروع التي تخدمها، ورسوم كل خدمة توصيل. الأرقام
            هنا تأتي من بيانات الفروع ومناطق التغطية المسجّلة، وليست تقديرات.
          </p>
          <ul className="delivery__notes">
            <li>الرسوم والمدد تُحسب بحسب المنطقة والفرع وخدمة التوصيل.</li>
            <li>الطلب متاح فقط داخل المناطق المغطاة أدناه.</li>
            <li>تُأكَّد الرسوم النهائية عند إتمام الطلب.</li>
          </ul>
        </div>

        <div className="delivery__panel">
          <div className="delivery__form">
            <label className="field">
              <span className="field__label">المحافظة</span>
              <select
                className="select"
                value={governorate}
                onChange={(event) => {
                  setGovernorate(event.target.value);
                  setCity("");
                  setZoneId(null);
                }}
              >
                <option value="">اختر المحافظة</option>
                {governorates.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">المدينة</span>
              <select
                className="select"
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setZoneId(null);
                }}
                disabled={governorate === ""}
              >
                <option value="">اختر المدينة</option>
                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">المنطقة</span>
              <select
                className="select"
                value={zoneId ?? ""}
                onChange={(event) =>
                  setZoneId(
                    event.target.value ? Number(event.target.value) : null,
                  )
                }
                disabled={city === ""}
              >
                <option value="">اختر المنطقة</option>
                {cityZones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="delivery__results">
            {zonesQuery.isLoading ? (
              <p className="small muted">جارٍ تحميل مناطق التغطية…</p>
            ) : null}

            {!zonesQuery.isLoading && zones.length === 0 ? (
              <p className="notice">
                لم تُسجَّل مناطق تغطية بعد. تُضاف المناطق ورسوم التوصيل من لوحة
                إدارة الصيدلية، وتظهر هنا مباشرة.
              </p>
            ) : null}

            {zones.length > 0 && zoneId === null ? (
              <p className="small muted">
                {governorate === ""
                  ? "اختر المحافظة الأول، بعدها المدينة، بعدها المنطقة."
                  : city === ""
                    ? "اختر المدينة لعرض مناطقها."
                    : "اختر المنطقة لعرض الفروع التي تخدمها."}
              </p>
            ) : null}

            {zoneId !== null && ratesQuery.isLoading ? (
              <p className="small muted">جارٍ تحميل خدمات التوصيل…</p>
            ) : null}

            {zoneId !== null &&
            !ratesQuery.isLoading &&
            branches.length === 0 ? (
              <p className="notice">
                لا توجد خدمات توصيل مسجّلة لهذه المنطقة حتى الآن.
              </p>
            ) : null}

            {branches.map((branch) => (
              <div key={branch.id} className="delivery__branch">
                <div className="delivery__branch-info">
                  <span className="delivery__branch-name">
                    <MapPin size={14} strokeWidth={1.7} />
                    {branch.name}
                  </span>
                  <span className="delivery__branch-address">
                    {branch.address}
                  </span>
                </div>
                <div className="delivery__branch-meta">
                  <span>من {formatMoney(branch.minFee)} ج.م</span>
                  {branch.window ? <span>{branch.window}</span> : null}
                  <span className="small muted">{branch.services} خدمة</span>
                </div>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    selectBranch(branch.id);
                    navigate("/products");
                  }}
                >
                  اطلب من هذا الفرع
                  <ArrowLeft size={14} strokeWidth={1.7} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
