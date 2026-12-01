import { ExternalLink, Image as ImageIcon, Play, X } from 'lucide-react';
import { PRODUCTS, UI_COPY, type ProductId, type UiLang } from '../data/products';
import { ExamGeneratorSim } from './simulators/ExamGeneratorSim';
import { PptBeakSim } from './simulators/PptBeakSim';
import { PptLabSim } from './simulators/PptLabSim';

export type ModalMode = 'screenshot' | 'live';

interface ProductModalProps {
  isOpen: boolean;
  mode: ModalMode;
  activeId: ProductId;
  lang: UiLang;
  onChangeMode: (mode: ModalMode) => void;
  onSelectProduct: (id: ProductId) => void;
  onClose: () => void;
}

export function ProductModal({
  isOpen,
  mode,
  activeId,
  lang,
  onChangeMode,
  onSelectProduct,
  onClose,
}: ProductModalProps) {
  if (!isOpen) return null;

  const product = PRODUCTS.find((p) => p.id === activeId) ?? PRODUCTS[0];
  const copy = UI_COPY[lang];

  return (
    <div
      className="fixed inset-0 z-40 bg-black/82 flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <div className="w-full max-w-6xl h-[93dvh] sm:h-[88vh] bg-[#0b1019] border border-white/14 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#101624]">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRODUCTS.map((p) => {
              const selected = p.id === product.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProduct(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-display-en font-semibold whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-white text-slate-950'
                      : 'bg-white/6 text-slate-300 hover:bg-white/12'
                  }`}
                >
                  <span
                    className="font-mono-num text-xs"
                    style={{ color: selected ? '#0f172a' : p.accentHex }}
                  >
                    {p.indexLabel}
                  </span>
                  <span>{p.title}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {/* Switch between Real Screenshot & Full Integrated Simulator */}
            <div className="flex items-center bg-white/6 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => onChangeMode('screenshot')}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  mode === 'screenshot'
                    ? 'bg-white/16 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'الصورة الحقيقية' : 'Screenshot'}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('live')}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  mode === 'live'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{lang === 'ar' ? 'محاكاة كاملة' : 'Live Simulator'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/8 hover:bg-white/16 text-slate-200 cursor-pointer transition-colors"
              aria-label={copy.closeModal}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Real Screenshot Zoom OR Complete Account-Free Simulation */}
        <div className="flex-1 bg-[#07090f] overflow-hidden relative flex items-center justify-center">
          {mode === 'screenshot' ? (
            <div className="w-full h-full p-4 sm:p-6 flex flex-col items-center justify-center gap-3 overflow-auto">
              <img
                src={product.screenshotUrl}
                alt={product.title}
                className="max-w-full max-h-[calc(100%-3rem)] rounded-xl border border-white/14 shadow-2xl object-contain"
              />
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>{product.tagline[lang]}</span>
                <button
                  type="button"
                  onClick={() => onChangeMode('live')}
                  className="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{copy.btnSim}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full h-full">
              {product.id === 'exam-generator' && <ExamGeneratorSim lang={lang} />}
              {product.id === 'ppt-lab' && <PptLabSim lang={lang} />}
              {product.id === 'ppt-beak' && <PptBeakSim lang={lang} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
