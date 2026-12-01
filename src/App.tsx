import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ExternalLink, MessageCircle, Share2, X } from 'lucide-react';
import { ProductModal, type ModalMode } from './components/ProductModal';
import { ProductSpotlight } from './components/ProductSpotlight';
import { TopBar } from './components/TopBar';
import {
  PRODUCTS,
  UI_COPY,
  type ProductId,
  type UiLang,
  type ViewFocus,
} from './data/products';
import { ShowcaseScene } from './three/ShowcaseScene';
import type { FeatureControlState } from './three/featureScreenRenderer';

const STAGE_ORDER: ViewFocus[] = ['overview', 'exam-generator', 'ppt-lab', 'ppt-beak'];

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ShowcaseScene | null>(null);
  const scrollCooldownRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);

  const [lang, setLang] = useState<UiLang>('ar');
  const [focus, setFocus] = useState<ViewFocus>('overview');
  const [hoveredId, setHoveredId] = useState<ProductId | null>(null);

  const [activeFeatureIdx, setActiveFeatureIdx] = useState<number | null>(null);
  const [featureControls, setFeatureControls] = useState<FeatureControlState>({
    shuffleSeed: 0,
    sunProgress: -1,
    knobMinutes: 15,
    knobTheme: 'horizon',
    watermarkAlpha: 0.25,
  });

  const [contactOpen, setContactOpen] = useState<boolean>(false);

  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<ModalMode>('live');
  const [modalProductId, setModalProductId] = useState<ProductId>('exam-generator');
  const [webglError, setWebglError] = useState<boolean>(false);

  // Sync RTL/LTR document direction and 3D stage layout offset
  useEffect(() => {
    const isRtl = lang === 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    sceneRef.current?.setDirection(isRtl);
  }, [lang]);

  const handleSelectFocus = useCallback((nextFocus: ViewFocus) => {
    setActiveFeatureIdx(null);
    setFocus(nextFocus);
  }, []);

  // Mount isolated Three.js canvas
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    try {
      const controller = new ShowcaseScene(
        mount,
        {
          onSelectProduct: (nextFocus) => {
            setActiveFeatureIdx(null);
            setFocus(nextFocus);
          },
          onHoverProduct: (nextHover) => {
            setHoveredId(nextHover);
          },
          onContextLostChange: (lost) => {
            setWebglError(lost);
          },
        },
        true
      );
      sceneRef.current = controller;

      return () => {
        controller.dispose();
        sceneRef.current = null;
      };
    } catch {
      setWebglError(true);
      return undefined;
    }
  }, []);

  useEffect(() => {
    sceneRef.current?.setFocus(focus);
  }, [focus]);

  // Sync currently active floating feature directly onto the 3D iPad Pro screen
  useEffect(() => {
    if (focus === 'overview' || activeFeatureIdx === null) {
      sceneRef.current?.setActiveFeature(null);
      return;
    }
    const product = PRODUCTS.find((p) => p.id === focus);
    const feat = product?.features[activeFeatureIdx] ?? null;
    sceneRef.current?.setActiveFeature(feat ? feat.animKey : null);
  }, [focus, activeFeatureIdx]);

  const handleUpdateFeatureControls = useCallback(
    (next: Partial<FeatureControlState>) => {
      setFeatureControls((prev) => {
        const merged = { ...prev, ...next };
        sceneRef.current?.setFeatureControls(next);
        return merged;
      });
    },
    []
  );

  const stepStage = useCallback(
    (direction: 1 | -1) => {
      const now = performance.now();
      if (now - scrollCooldownRef.current < 560) return;
      scrollCooldownRef.current = now;

      // Inside Feature Mode: scroll smoothly advances/rewinds features on the floating iPad!
      if (focus !== 'overview' && activeFeatureIdx !== null) {
        const prod = PRODUCTS.find((p) => p.id === focus);
        const total = prod?.features.length ?? 0;
        const nextFeat = activeFeatureIdx + direction;
        if (nextFeat >= 0 && nextFeat < total) {
          setActiveFeatureIdx(nextFeat);
          return;
        }
        if (nextFeat < 0) {
          setActiveFeatureIdx(null);
          return;
        }
        // Past last feature: move smoothly to next tablet product
        const currIdx = STAGE_ORDER.indexOf(focus);
        if (currIdx < STAGE_ORDER.length - 1) {
          setActiveFeatureIdx(null);
          setFocus(STAGE_ORDER[currIdx + 1]);
        } else {
          setActiveFeatureIdx(null);
        }
        return;
      }

      setFocus((prev) => {
        const currIdx = STAGE_ORDER.indexOf(prev);
        const nextIdx = Math.max(0, Math.min(STAGE_ORDER.length - 1, currIdx + direction));
        return STAGE_ORDER[nextIdx];
      });
    },
    [focus, activeFeatureIdx]
  );

  // Wheel & touch swipe elevator transitions across vertical tablets & floating features
  useEffect(() => {
    if (modalOpen || contactOpen || webglError) return undefined;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 18) return;
      stepStage(e.deltaY > 0 ? 1 : -1);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null || e.changedTouches.length === 0) return;
      const dy = touchStartYRef.current - e.changedTouches[0].clientY;
      touchStartYRef.current = null;
      if (Math.abs(dy) > 45) {
        stepStage(dy > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [modalOpen, contactOpen, webglError, stepStage]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalOpen) setModalOpen(false);
        else if (contactOpen) setContactOpen(false);
        else if (activeFeatureIdx !== null) setActiveFeatureIdx(null);
        else setFocus('overview');
      } else if (!modalOpen && !contactOpen) {
        if (e.key === '0') handleSelectFocus('overview');
        if (e.key === '1') handleSelectFocus('exam-generator');
        if (e.key === '2') handleSelectFocus('ppt-lab');
        if (e.key === '3') handleSelectFocus('ppt-beak');
        if (e.key === 'ArrowDown') stepStage(1);
        if (e.key === 'ArrowUp') stepStage(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, contactOpen, activeFeatureIdx, stepStage, handleSelectFocus]);

  const openModal = useCallback(
    (mode: ModalMode, targetId?: ProductId) => {
      const resolved =
        targetId ?? (focus !== 'overview' ? focus : hoveredId ?? 'exam-generator');
      setContactOpen(false);
      setModalProductId(resolved);
      setModalMode(mode);
      setModalOpen(true);
    },
    [focus, hoveredId]
  );

  const copy = UI_COPY[lang];
  const hoveredProduct = hoveredId
    ? PRODUCTS.find((p) => p.id === hoveredId) ?? null
    : null;

  return (
    <div className="relative w-full h-full bg-[#06080f] text-slate-100 select-none overflow-hidden">
      {/* Isolated WebGL Vertical iPad Showcase Stage */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-full h-full z-0"
        aria-label="PPT 3D Vertical Tablet Showcase Stage"
      />

      {/* Graceful WebGL Fallback */}
      {webglError && (
        <div className="fixed inset-0 z-10 flex items-center justify-center p-6 bg-[#06080f]">
          <div className="max-w-lg w-full bg-[#101521] border border-white/12 rounded-2xl p-6 text-center space-y-4">
            <img
              src="/ppt-logo.png"
              alt="PPT"
              className="h-9 w-auto mx-auto object-contain"
            />
            <p className="text-sm text-slate-300 leading-relaxed">
              {copy.webglFallback}
            </p>
            <button
              type="button"
              onClick={() => openModal('live', 'exam-generator')}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-bold cursor-pointer"
            >
              {copy.ctaLive}
            </button>
          </div>
        </div>
      )}

      {/* Clean Mobile-Ready Top Bar */}
      <TopBar
        lang={lang}
        focus={focus}
        onSelectFocus={handleSelectFocus}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        onOpenContact={() => setContactOpen(true)}
        onOpenLive={() => openModal('live')}
      />

      {/* Vertical Stage Progress Indicator (hidden on tiny portrait widths to keep viewport clear) */}
      {!webglError && (
        <div
          className="hidden sm:flex fixed top-1/2 -translate-y-1/2 end-4 md:end-6 z-20 flex-col items-center gap-2.5"
          aria-label="Stage progress"
        >
          {STAGE_ORDER.map((stage) => {
            const active = focus === stage;
            const prod = stage === 'overview' ? null : PRODUCTS.find((p) => p.id === stage);
            return (
              <button
                key={stage}
                type="button"
                onClick={() => handleSelectFocus(stage)}
                className="group p-1 cursor-pointer flex items-center gap-2"
                title={prod ? prod.title : copy.navAll}
                aria-label={prod ? prod.title : copy.navAll}
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active ? 'w-2 h-7 bg-white' : 'w-1.5 h-2.5 bg-white/30 group-hover:bg-white/65'
                  }`}
                  style={active && prod ? { backgroundColor: prod.accentHex } : undefined}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Overview Integrated Editorial Copy (Bottom-docked on mobile, mid-side on desktop) */}
      <AnimatePresence>
        {!webglError && focus === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2 inset-x-0 md:inset-x-auto md:start-12 md:max-w-[430px] z-10 pointer-events-none bg-gradient-to-t from-[#06080f] via-[#06080f]/92 to-transparent md:bg-none px-4 pb-4 pt-10 md:p-0 space-y-2.5 sm:space-y-3.5"
          >
            <div className="text-xs sm:text-sm font-bold text-sky-400">
              {copy.heroEyebrow}
            </div>
            <h1 className="text-xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug">
              {copy.heroTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
              {hoveredProduct
                ? `${hoveredProduct.title} — ${hoveredProduct.tagline[lang]}`
                : copy.heroHint}
            </p>
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleSelectFocus('exam-generator')}
                className="px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>{copy.scrollNext}</span>
                <ChevronDown className="w-3.5 h-3.5 text-sky-400 animate-bounce" />
              </button>
            </div>

            {/* Direct Contact PPT Strip */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-1 text-xs">
              <a
                href="https://wa.me/201021322693"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="font-mono-num">WhatsApp: 01021322693</span>
              </a>
              <span className="text-white/20">|</span>
              <a
                href="https://facebook.com/pptco"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>facebook.com/pptco</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Product Integrated Editorial Typography + On-Tablet Feature Storyboard */}
      {!webglError && focus !== 'overview' && (
        <ProductSpotlight
          productId={focus}
          lang={lang}
          activeFeatureIdx={activeFeatureIdx}
          featureControls={featureControls}
          onSelectFeatureIdx={setActiveFeatureIdx}
          onUpdateControls={handleUpdateFeatureControls}
          onSelectFocus={handleSelectFocus}
          onZoomImage={(id) => openModal('screenshot', id)}
          onOpenLive={(id) => openModal('live', id)}
        />
      )}

      {/* Contact PPT Modal */}
      {contactOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#0b101b] border border-white/15 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/ppt-logo.png"
                  alt="PPT"
                  className="h-7 w-auto object-contain shrink-0"
                />
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {lang === 'ar' ? 'تواصل مع شركة PPT' : 'Contact PPT Developers'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'ar'
                      ? 'للاشتراك أو الاستفسار عن برامج PPT للمدرسين'
                      : 'Reach out for subscriptions, demos & support'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="p-1.5 rounded-lg bg-white/8 hover:bg-white/16 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <a
                href="https://wa.me/201021322693"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs text-emerald-300 font-bold">WhatsApp</div>
                    <div className="font-mono-num text-base font-black text-white">
                      01021322693
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-emerald-300" />
              </a>

              <a
                href="https://facebook.com/pptco"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-sky-500/12 hover:bg-sky-500/20 border border-sky-400/35 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Share2 className="w-6 h-6 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-xs text-sky-300 font-bold">Facebook Page</div>
                    <div className="font-display-en text-base font-black text-white">
                      facebook.com/pptco
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-sky-300" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Real Screenshot Lightbox / Complete Account-Free Simulators */}
      <ProductModal
        isOpen={modalOpen}
        mode={modalMode}
        activeId={modalProductId}
        lang={lang}
        onChangeMode={setModalMode}
        onSelectProduct={setModalProductId}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
