import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Image as ImageIcon,
  LayoutGrid,
  Play,
  RefreshCw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  PRODUCTS,
  UI_COPY,
  type FeatureAnimKey,
  type ProductId,
  type UiLang,
  type ViewFocus,
} from '../data/products';
import type { FeatureControlState } from '../three/featureScreenRenderer';

interface ProductSpotlightProps {
  productId: ProductId;
  lang: UiLang;
  activeFeatureIdx: number | null;
  featureControls: FeatureControlState;
  onSelectFeatureIdx: (idx: number | null) => void;
  onUpdateControls: (next: Partial<FeatureControlState>) => void;
  onSelectFocus: (focus: ViewFocus) => void;
  onZoomImage: (id: ProductId) => void;
  onOpenLive: (id: ProductId) => void;
}

export function ProductSpotlight({
  productId,
  lang,
  activeFeatureIdx,
  featureControls,
  onSelectFeatureIdx,
  onUpdateControls,
  onSelectFocus,
  onZoomImage,
  onOpenLive,
}: ProductSpotlightProps) {
  const idx = PRODUCTS.findIndex((p) => p.id === productId);
  const product = PRODUCTS[idx] ?? PRODUCTS[0];
  const prevTarget: ViewFocus = idx > 0 ? PRODUCTS[idx - 1].id : 'overview';
  const nextTarget: ViewFocus | null =
    idx < PRODUCTS.length - 1 ? PRODUCTS[idx + 1].id : null;
  const copy = UI_COPY[lang];

  const isFeatureMode = activeFeatureIdx !== null;
  const activeFeature =
    isFeatureMode ? product.features[activeFeatureIdx] ?? product.features[0] : null;

  const renderInline3DControls = (animKey: FeatureAnimKey) => {
    switch (animKey) {
      case 'shuffle-models':
        return (
          <div className="pointer-events-auto flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() =>
                onUpdateControls({ shuffleSeed: featureControls.shuffleSeed + 1 })
              }
              className="px-3.5 py-1.5 rounded-full bg-sky-500/20 hover:bg-sky-500/32 border border-sky-400/45 text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'اعمل خلط جديد على التابلت' : 'Shuffle Again on Tablet'}</span>
            </button>
          </div>
        );

      case 'watermark-brand':
        return (
          <div className="pointer-events-auto flex items-center gap-3 max-w-xs pt-0.5">
            <span className="text-[11px] font-bold text-slate-400 shrink-0">
              {lang === 'ar' ? 'وضوح العلامة:' : 'Watermark:'}
            </span>
            <input
              type="range"
              min={0.1}
              max={0.5}
              step={0.05}
              value={featureControls.watermarkAlpha}
              onChange={(e) =>
                onUpdateControls({ watermarkAlpha: Number(e.target.value) })
              }
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>
        );

      case 'lab-simulations':
        return (
          <div className="pointer-events-auto flex items-center gap-2.5 max-w-xs pt-0.5">
            <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={featureControls.sunProgress < 0 ? 0.35 : featureControls.sunProgress}
              onChange={(e) =>
                onUpdateControls({ sunProgress: Number(e.target.value) })
              }
              className="w-full accent-emerald-400 cursor-pointer"
            />
            {featureControls.sunProgress >= 0 && (
              <button
                type="button"
                onClick={() => onUpdateControls({ sunProgress: -1 })}
                className="text-[10px] text-emerald-300 underline cursor-pointer shrink-0"
              >
                Auto
              </button>
            )}
          </div>
        );

      case 'beak-knob':
        return (
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 pt-0.5">
            {[5, 10, 15, 20, 30].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdateControls({ knobMinutes: m })}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold cursor-pointer transition-colors ${
                  featureControls.knobMinutes === m
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                {m}m
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                onUpdateControls({
                  knobTheme:
                    featureControls.knobTheme === 'horizon' ? 'classic' : 'horizon',
                })
              }
              className="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[11px] font-bold cursor-pointer"
            >
              {featureControls.knobTheme === 'horizon' ? 'Horizon Pro' : 'Classic Glass'}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.section
      key={product.id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2 inset-x-0 md:inset-x-auto md:start-12 md:max-w-[440px] z-20 pointer-events-none bg-gradient-to-t from-[#06080f] via-[#06080f]/92 to-transparent md:bg-none px-4 pb-4 pt-10 md:p-0"
      aria-label={product.title}
    >
      {!isFeatureMode || !activeFeature ? (
          /* === PRODUCT SUMMARY MODE === */
          <div className="space-y-3 sm:space-y-4">
            {/* Index + Audience */}
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num text-xs sm:text-sm font-black tracking-widest"
                style={{ color: product.accentHex }}
              >
                {product.indexLabel}
              </span>
              <span
                className="w-6 sm:w-8 h-[2px] rounded-full"
                style={{ backgroundColor: product.accentHex }}
              />
              <span className="text-xs sm:text-sm font-bold text-slate-300">
                {product.audience[lang]}
              </span>
            </div>

            {/* Borderless Integrated Editorial Title & Copy */}
            <div className="space-y-1.5 sm:space-y-2">
              <h2 className="font-display-en text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.1]">
                {product.title}
              </h2>
              <p className="text-xs sm:text-base font-medium text-slate-200 leading-relaxed max-w-md">
                {product.tagline[lang]}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onSelectFeatureIdx(0)}
                className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-slate-950 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-[1.03]"
                style={{ backgroundColor: product.accentHex }}
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{copy.btnFeatures}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenLive(product.id)}
                className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white/14 hover:bg-white/24 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{copy.btnSim}</span>
              </button>

              <button
                type="button"
                onClick={() => onZoomImage(product.id)}
                className="px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-full bg-white/8 hover:bg-white/16 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{copy.btnRealImg}</span>
              </button>
            </div>

            {/* Stage Navigation */}
            <div className="pointer-events-auto flex items-center gap-4 pt-0.5 text-[11px] sm:text-xs font-semibold text-slate-400">
              <button
                type="button"
                onClick={() => onSelectFocus(prevTarget)}
                className="hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'السابق' : 'Previous'}</span>
              </button>

              {nextTarget && (
                <button
                  type="button"
                  onClick={() => onSelectFocus(nextTarget)}
                  className="hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onSelectFocus('overview')}
                className="hover:text-white flex items-center gap-1 cursor-pointer transition-colors ms-auto md:ms-2"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{copy.navAll}</span>
              </button>
            </div>
          </div>
        ) : (
          /* === FLOATING ON-STAGE FEATURE STORYBOARD (ANIMATES RIGHT ON THE 3D IPAD!) === */
          <div className="space-y-2.5 sm:space-y-3.5">
            {/* Eyebrow & Live Feature Counter */}
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono-num text-[11px] sm:text-xs font-black tracking-wider px-2 py-0.5 rounded-full bg-white/10"
                style={{ color: product.accentHex }}
              >
                {product.title} · {activeFeatureIdx + 1}/{product.features.length}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-400">
                {lang === 'ar' ? 'عرض حي على التابلت' : 'Live on Tablet'}
              </span>
            </div>

            {/* Floating Feature Title & Copy */}
            <div className="space-y-1 sm:space-y-2">
              <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                {activeFeature.title[lang]}
              </h2>
              <p className="text-xs sm:text-base font-medium text-slate-200 leading-relaxed max-w-md">
                {activeFeature.summary[lang]}
              </p>
            </div>

            {/* Live Feature Interactive Trigger affecting the 3D Tablet Screen */}
            {renderInline3DControls(activeFeature.animKey)}

            {/* Floating Feature Step Selector */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 pt-0.5">
              {product.features.map((feat, fIdx) => {
                const selected = fIdx === activeFeatureIdx;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => onSelectFeatureIdx(fIdx)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      selected
                        ? 'text-slate-950 shadow'
                        : 'bg-white/10 text-slate-300 hover:bg-white/18'
                    }`}
                    style={selected ? { backgroundColor: product.accentHex } : undefined}
                  >
                    {fIdx + 1}. {feat.title[lang].split(' ').slice(0, 3).join(' ')}
                  </button>
                );
              })}
            </div>

            {/* Actions + Step Controls */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() =>
                  onSelectFeatureIdx(
                    activeFeatureIdx > 0
                      ? activeFeatureIdx - 1
                      : product.features.length - 1
                  )
                }
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
                aria-label="Previous feature"
              >
                {lang === 'ar' ? (
                  <ArrowRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowLeft className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onSelectFeatureIdx(
                    activeFeatureIdx < product.features.length - 1
                      ? activeFeatureIdx + 1
                      : 0
                  )
                }
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
                aria-label="Next feature"
              >
                {lang === 'ar' ? (
                  <ArrowLeft className="w-3.5 h-3.5" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenLive(product.id)}
                className="px-3.5 py-1.5 sm:py-2 rounded-full text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: product.accentHex }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{copy.btnSim}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectFeatureIdx(null)}
                className="px-3 py-1.5 sm:py-2 rounded-full bg-white/10 hover:bg-white/18 text-slate-200 text-xs font-bold cursor-pointer ms-auto md:ms-0"
              >
                {lang === 'ar' ? 'رجوع' : 'Back'}
              </button>
            </div>
          </div>
        )}
    </motion.section>
  );
}
