import { Link } from 'react-router-dom';
import { useBranch } from '../branch/BranchProvider';

export function AboutPage() {
  const { branches } = useBranch();
  const active = branches.filter((branch) => branch.isActive);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">عن Pharmora</span>
        </nav>

        <header className="page-head">
          <h1>عن Pharmora</h1>
          <p>
            Pharmora صيدلية سلسلة فروع تحت علامة واحدة. الكتالوج مشترك، وكل فرع يحدد سعره وتوافره، لأن
            الصيدلية ليست مخزنًا واحدًا بل شبكة فروع تخدم مناطق مختلفة.
          </p>
        </header>

        <div className="section-block" style={{ maxInlineSize: '62ch' }}>
          <p className="lede">
            الفكرة بسيطة: تعرف احتياجك، تختار فرعك، وترى السعر الحقيقي والتوافر قبل أن تطلب. لا أسعار
            مُقدّرة، ولا توافر مفترض.
          </p>
          <p className="muted">
            وراء الواجهة نظام يدير الدفعات وتواريخ الانتهاء ومخزون كل فرع، ويحجز الكمية عند الطلب حتى لا
            يُباع آخر شريط مرتين. ولهذا تظهر بعض المنتجات متاحة في فرع وغير متاحة في آخر.
          </p>
          <div className="spec-list">
            <div className="spec-list__row">
              <dt>الكتالوج</dt>
              <dd>منتج واحد ببيانات دواء موحّدة، وسعر مستقل لكل فرع.</dd>
            </div>
            <div className="spec-list__row">
              <dt>الطلب</dt>
              <dd>سلة مرتبطة بفرع واحد، ثم عنوان داخل منطقة تغطية، ثم خدمة توصيل.</dd>
            </div>
            <div className="spec-list__row">
              <dt>الدفع</dt>
              <dd>الدفع نقدًا عند الاستلام في النسخة الحالية.</dd>
            </div>
            <div className="spec-list__row">
              <dt>الفروع</dt>
              <dd>{active.length > 0 ? `${active.length} فرع منشور حاليًا.` : 'تُنشر الفروع من إدارة الصيدلية.'}</dd>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn--sm">
              اكتشف المنتجات
            </Link>
            <Link to="/categories" className="btn btn--ghost btn--sm">
              الأقسام
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
