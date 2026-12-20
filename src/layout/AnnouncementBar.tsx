import { MapPin } from 'lucide-react';
import { useBranch } from '../features/branch/BranchProvider';
import { useUi } from '../features/ui/UiProvider';

export function AnnouncementBar() {
  const { branch } = useBranch();
  const { openBranchPrompt } = useUi();

  return (
    <div className="announce">
      <div className="container container--wide announce__inner">
        <p className="announce__note">الأسعار والتوافر تُعرض بحسب الفرع — الطلب داخل نطاق التغطية فقط.</p>
        <p className="announce__note announce__note--short">أسعار وتوافر حسب فرعك</p>
        <button type="button" className="announce__branch" onClick={openBranchPrompt}>
          <MapPin size={13} strokeWidth={1.7} />
          <span>{branch ? branch.name : 'اختر فرعك'}</span>
        </button>
      </div>
    </div>
  );
}
