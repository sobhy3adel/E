import { Globe, MessageCircle, Play } from 'lucide-react';
import { PRODUCTS, UI_COPY, type UiLang, type ViewFocus } from '../data/products';

interface TopBarProps {
  lang: UiLang;
  focus: ViewFocus;
  onSelectFocus: (focus: ViewFocus) => void;
  onToggleLang: () => void;
  onOpenContact: () => void;
  onOpenLive: () => void;
}

const SHORT_TITLES: Record<string, string> = {
  'exam-generator': 'Exam Gen',
  'ppt-lab': 'LAB',
  'ppt-beak': 'BeAK',
};

export function TopBar({
  lang,
  focus,
  onSelectFocus,
  onToggleLang,
  onOpenContact,
  onOpenLive,
}: TopBarProps) {
  const copy = UI_COPY[lang];

  return (
    <header className="fixed top-0 inset-x-0 z-20 h-14 sm:h-16 px-3 sm:px-6 bg-[#090c12]/95 border-b border-white/10 flex items-center justify-between gap-2 sm:gap-3">
      {/* Zone 1: Brand Logo */}
      <button
        type="button"
        onClick={() => onSelectFocus('overview')}
        className="flex items-center shrink-0 cursor-pointer group py-1"
        aria-label="PPT Home"
      >
        <img
          src="/ppt-logo.png"
          alt="PPT"
          className="h-5 sm:h-7 w-auto object-contain transition-transform group-hover:scale-105"
        />
      </button>

      {/* Zone 2: Responsive Product Switcher */}
      <nav
        aria-label="Product stations"
        className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar min-w-0"
      >
        <button
          type="button"
          onClick={() => onSelectFocus('overview')}
          className={`px-1.5 sm:px-3 py-1.5 rounded-lg text-[10.5px] sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            focus === 'overview'
              ? 'bg-white/15 text-white'
              : 'text-slate-400 hover:text-white hover:bg-white/6'
          }`}
        >
          {lang === 'ar' ? 'الكل' : 'All'}
        </button>

        {PRODUCTS.map((p) => {
          const active = focus === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectFocus(p.id)}
              className={`px-1.5 sm:px-3 py-1.5 rounded-lg text-[10.5px] sm:text-sm font-display-en font-semibold whitespace-nowrap transition-colors flex items-center gap-1 sm:gap-1.5 cursor-pointer ${
                active
                  ? 'bg-white/15 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/6'
              }`}
            >
              <span
                className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
                style={{ backgroundColor: p.accentHex }}
              />
              <span className="sm:hidden">{SHORT_TITLES[p.id] ?? p.title}</span>
              <span className="hidden sm:inline">{p.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Contact + Language + CTA */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenContact}
          className="px-2 sm:px-2.5 py-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/12 hover:bg-emerald-500/22 text-emerald-300 text-[11px] sm:text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer transition-colors"
          title={lang === 'ar' ? 'تواصل مع PPT' : 'Contact PPT'}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">
            {lang === 'ar' ? 'تواصل معنا' : 'Contact'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="px-2 sm:px-2.5 py-1.5 rounded-lg border border-white/12 bg-white/5 hover:bg-white/10 text-slate-200 text-[11px] sm:text-xs font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors"
          aria-label="Switch language"
        >
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span className="font-display-en">{lang === 'ar' ? 'EN' : 'عربي'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenLive}
          className="hidden md:flex px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs sm:text-sm font-bold whitespace-nowrap items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{copy.ctaLive}</span>
        </button>
      </div>
    </header>
  );
}
