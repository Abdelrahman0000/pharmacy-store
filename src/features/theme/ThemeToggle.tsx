import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, currentTheme, readStoredTheme, type Theme } from './theme';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme() ?? currentTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const dark = theme === 'dark';

  return (
    <div className="theme-row">
      <span className={`theme-row__icon${dark ? ' is-active' : ''}`} aria-hidden="true">
        {dark ? <Moon size={16} strokeWidth={1.8} /> : <Sun size={16} strokeWidth={1.8} />}
      </span>
      <div className="theme-row__text">
        <span className="theme-row__title">الوضع الليلي</span>
        <span className="theme-row__hint">بيتحفظ على الجهاز ده وبيشتغل على كل الصفحات.</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label="الوضع الليلي"
        className={`theme-switch${dark ? ' is-on' : ''}`}
        onClick={() => setTheme(dark ? 'light' : 'dark')}
      >
        <span className="theme-switch__knob" />
      </button>
    </div>
  );
}
