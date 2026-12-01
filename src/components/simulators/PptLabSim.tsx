import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  Hand,
  Lock,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Thermometer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { UiLang } from '../../data/products';

interface PptLabSimProps {
  lang: UiLang;
}

type SimId = 'butterfly' | 'sundial' | 'ground-temp' | 'sound' | 'lizards' | 'circuit';

interface LabItem {
  id: SimId;
  grade: 4 | 5 | 6;
  term: 'Term 1' | 'Term 2';
  chapter: string;
  duration: string;
  title: string;
  lesson: string;
  desc: string;
  accent: string;
  free: boolean;
}

const LAB_CATALOG: LabItem[] = [
  {
    id: 'butterfly',
    grade: 4,
    term: 'Term 1',
    chapter: 'CHAPTER 02',
    duration: '10 min',
    title: 'lets expand butterfly',
    lesson: 'LESSON 01 · EGGS AND LARVAE',
    desc: 'Interactive 4-step science mission: Preparation, Daily Care, Pupa Stage & Adult Butterfly.',
    accent: '#38bdf8',
    free: true,
  },
  {
    id: 'sundial',
    grade: 4,
    term: 'Term 2',
    chapter: 'CHAPTER 04',
    duration: '10 min',
    title: 'Sundial',
    lesson: 'LESSON 04 · SHADOWS AND THE SUN (2)',
    desc: 'Slide time from East (6 AM) to West (6 PM) and watch realistic Sundial shadows sweep live.',
    accent: '#f59e0b',
    free: true,
  },
  {
    id: 'ground-temp',
    grade: 4,
    term: 'Term 2',
    chapter: 'CHAPTER 04',
    duration: '10 min',
    title: 'Measuring Ground Temperature in a Sunny Place and a Shady Place',
    lesson: 'LESSON 05 · SUN AND SHADE',
    desc: 'Test Thermometer, Radiation Thermometer & Your Hand across sunlit sand vs tree shade.',
    accent: '#10b981',
    free: true,
  },
  {
    id: 'sound',
    grade: 5,
    term: 'Term 1',
    chapter: 'CHAPTER 02',
    duration: '12 min',
    title: 'Sound & Vibration Lab',
    lesson: 'LESSON 02 · PITCH & VIBRATIONS',
    desc: 'Hum on vocal cords, strike the metal triangle, and pluck the flexible ruler on the bench.',
    accent: '#06b6d4',
    free: true,
  },
  {
    id: 'lizards',
    grade: 5,
    term: 'Term 1',
    chapter: 'CHAPTER 01',
    duration: '10 min',
    title: 'How Lizards Behave',
    lesson: 'LESSON 03 · SUMMER & WINTER ADAPTATION',
    desc: 'Switch summer heat vs winter cold and watch Starred Agama desert rock behavior live.',
    accent: '#a78bfa',
    free: true,
  },
  {
    id: 'circuit',
    grade: 6,
    term: 'Term 2',
    chapter: 'CHAPTER 03',
    duration: '15 min',
    title: 'Simple Electric Circuit',
    lesson: 'LESSON 01 · CONDUCTORS & FLOW',
    desc: 'Flip the lab knife switch to see live electron current illuminate the tungsten bulb.',
    accent: '#fbbf24',
    free: false,
  },
];

export function PptLabSim({ lang }: PptLabSimProps) {
  const [navTab, setNavTab] = useState<'all-labs' | 'chapters'>('all-labs');
  const [gradeFilter, setGradeFilter] = useState<'all' | 4 | 5 | 6>('all');
  const [availFilter, setAvailFilter] = useState<'all' | 'free' | 'completed'>('free');
  const [doneIds, setDoneIds] = useState<SimId[]>([]);
  const [search, setSearch] = useState('');
  const [activeLab, setActiveLab] = useState<LabItem | null>(null);

  // Sundial Quest real simulation state
  const [sunHour, setSunHour] = useState<number>(9.5);
  const [sundialStep, setSundialStep] = useState<number>(1);
  const [sundialScore, setSundialScore] = useState<number>(5);
  const [sundialQuizAns, setSundialQuizAns] = useState<number | null>(null);

  // Butterfly habitat mission states
  const [butterflyStep, setButterflyStep] = useState<number>(0);
  const [leavesFed, setLeavesFed] = useState<number>(1);
  const [misted, setMisted] = useState<boolean>(false);
  const [lidOpen, setLidOpen] = useState<boolean>(false);

  // Ground Temperature realistic scene states
  const [probeTool, setProbeTool] = useState<'thermometer' | 'ir' | 'hand'>('ir');
  const [probePlace, setProbePlace] = useState<'sun' | 'shade'>('sun');

  // Sound & Vibration Lab states
  const [soundStep, setSoundStep] = useState<number>(0);
  const [soundHz, setSoundHz] = useState<number>(48);
  const [isVibrating, setIsVibrating] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Lizards desert rock behavior states
  const [lizardWeather, setLizardWeather] = useState<'summer' | 'winter'>('summer');
  const [lizardTab, setLizardTab] = useState<'scene' | 'quiz'>('scene');
  const [lizardQuizAns, setLizardQuizAns] = useState<number | null>(null);

  // Electric circuit states
  const [circuitClosed, setCircuitClosed] = useState<boolean>(true);
  const [voltage, setVoltage] = useState<number>(3);

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const triggerAcousticVibration = (freqMultiplier = 1) => {
    setIsVibrating(true);
    window.setTimeout(() => setIsVibrating(false), 1200);
    if (soundMuted) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = soundStep === 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime((160 + soundHz * 4.5) * freqMultiplier, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    } catch {
      // Ignore if audio context blocked
    }
  };

  const toggleDone = (id: SimId) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const visibleLabs = useMemo(() => {
    return LAB_CATALOG.filter((l) => {
      if (gradeFilter !== 'all' && l.grade !== gradeFilter) return false;
      if (availFilter === 'free' && !l.free) return false;
      if (availFilter === 'completed' && !doneIds.includes(l.id)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.lesson.toLowerCase().includes(q) ||
          l.desc.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [gradeFilter, availFilter, search, doneIds]);

  const formatSolarTime = (hr: number) => {
    const h = Math.floor(hr);
    const m = Math.round((hr - h) * 60);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${displayH}:${m === 0 ? '00' : m < 10 ? `0${m}` : m} ${suffix}`;
  };

  const renderCardThumbnail = (lab: LabItem) => {
    if (lab.id === 'butterfly') {
      return (
        <div className="grid grid-cols-2 gap-1.5 w-full">
          {['01 Preparation', '02 Daily Care', '03 Pupa Stage', '04 Butterfly'].map((st) => (
            <div
              key={st}
              className="px-2 py-1 rounded bg-[#0c1a30] border border-sky-400/20 text-[9px] font-mono-num text-sky-200 truncate"
            >
              {st}
            </div>
          ))}
        </div>
      );
    }
    if (lab.id === 'sundial') {
      return (
        <svg viewBox="0 0 220 72" className="w-full h-16 rounded-lg bg-gradient-to-b from-[#0b2342] to-[#111827]">
          <path d="M 24 62 Q 110 4 196 62" fill="none" stroke="rgba(251,191,36,0.35)" strokeDasharray="4 4" />
          <circle cx="152" cy="24" r="9" fill="#fbbf24" />
          <ellipse cx="110" cy="60" rx="34" ry="7" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          <line x1="110" y1="60" x2="88" y2="57" stroke="#020617" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="110" y1="60" x2="110" y2="39" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }
    if (lab.id === 'ground-temp') {
      return (
        <div className="grid grid-cols-3 gap-1.5 w-full text-center">
          {['Thermometer', 'Radiation IR', 'Your Hand'].map((tool) => (
            <div
              key={tool}
              className="py-2 px-1 rounded bg-[#0c1a30] border border-emerald-400/25 text-[9px] font-bold text-emerald-300"
            >
              {tool}
            </div>
          ))}
        </div>
      );
    }
    if (lab.id === 'sound') {
      return (
        <svg viewBox="0 0 200 56" className="w-full h-14 rounded-lg bg-[#071122]">
          <path
            d="M 10 28 Q 30 6, 50 28 T 90 28 T 130 28 T 170 28 T 190 28"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.5"
          />
        </svg>
      );
    }
    if (lab.id === 'lizards') {
      return (
        <div className="grid grid-cols-2 gap-2 w-full text-[9px] font-bold">
          <div className="p-2 rounded bg-amber-500/15 border border-amber-400/30 text-amber-200">
            Situation 1: Hot Summer
          </div>
          <div className="p-2 rounded bg-sky-500/15 border border-sky-400/30 text-sky-200">
            Situation 2: Cold Winter
          </div>
        </div>
      );
    }
    return (
      <svg viewBox="0 0 180 56" className="w-full h-14 rounded-lg bg-[#08101c]">
        <rect x="28" y="14" width="124" height="28" rx="6" fill="none" stroke="#f59e0b" strokeWidth="2" />
        <circle cx="90" cy="14" r="6" fill="#fbbf24" />
      </svg>
    );
  };

  // Sundial physics calculation
  const sunProgress = (sunHour - 6) / 12; // 0 (6AM East) -> 1 (6PM West)
  const sunSvgX = 680 - sunProgress * 560; // East on right -> West on left matching real lab screenshot!
  const sunSvgY = 230 - Math.sin(sunProgress * Math.PI) * 175;
  const shadowDir = sunHour < 12 ? -1 : 1; // Sun in East casts shadow to West (left)
  const shadowPixels = Math.abs(12 - sunHour) * 20 + 18;
  const shadowCm = Math.round(Math.abs(12 - sunHour) * 14 + 10);

  return (
    <div dir="ltr" className="w-full h-full bg-[#04070d] text-slate-100 flex flex-col overflow-hidden relative font-display-en">
      {/* Authentic PPT LAB Top Nav */}
      <div className="px-5 py-3 border-b border-white/10 bg-[#070b13] flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <span className="font-black text-xl tracking-wider text-white">
            L<span className="text-sky-400">Λ</span>B
          </span>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setNavTab('chapters')}
              className={`pb-1 cursor-pointer transition-colors ${
                navTab === 'chapters'
                  ? 'text-white border-b-2 border-sky-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Chapters
            </button>
            <button
              type="button"
              onClick={() => setNavTab('all-labs')}
              className={`pb-1 cursor-pointer transition-colors ${
                navTab === 'all-labs'
                  ? 'text-white border-b-2 border-sky-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Labs
            </button>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
          {lang === 'ar' ? 'معمل محاكاة تفاعلي مفتوح' : 'Interactive Lab Vault Ready'}
        </span>
      </div>

      {/* Main Catalog / Chapters */}
      <div className="flex-1 overflow-y-auto custom-scroll p-5 sm:p-6 space-y-5">
        {navTab === 'chapters' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-white">Curriculum Chapters (G4 – G6)</h3>
              <button
                type="button"
                onClick={() => setNavTab('all-labs')}
                className="text-xs font-bold text-sky-400 cursor-pointer"
              >
                View All Labs →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {([4, 5, 6] as const).map((g) => (
                <div key={g} className="bg-[#090e18] border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-base text-white flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-sky-400" /> Grade {g} Science
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-400">Term 1 &amp; 2</span>
                  </div>
                  <div className="space-y-2">
                    {LAB_CATALOG.filter((l) => l.grade === g).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveLab(item)}
                        className="w-full p-2.5 rounded-lg bg-[#0d1424] hover:bg-[#131d33] border border-white/8 text-start flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{item.title}</div>
                          <div className="text-[10px] font-mono-num text-slate-400">
                            {item.term} · {item.chapter}
                          </div>
                        </div>
                        <Play className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono-num uppercase tracking-wider text-sky-400 font-bold">
                  COMPLETE CATALOG
                </div>
                <h3 className="text-2xl font-extrabold text-white mt-0.5">All Science Labs</h3>
              </div>
              <div className="font-mono-num text-xs text-slate-400">
                {visibleLabs.length} Experiments
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute top-1/2 -translate-y-1/2 left-3" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search units, chapters, lessons, or labs..."
                  className="w-full bg-[#090e18] border border-white/12 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center bg-[#090e18] border border-white/10 rounded-lg p-1 text-xs font-semibold">
                  {(['all', 4, 5, 6] as const).map((g) => (
                    <button
                      key={String(g)}
                      type="button"
                      onClick={() => setGradeFilter(g)}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        gradeFilter === g ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {g === 'all' ? 'All Grades' : `G${g}`}
                    </button>
                  ))}
                </div>

                <div className="flex items-center bg-[#090e18] border border-white/10 rounded-lg p-1 text-xs font-semibold">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'free', label: 'Free Demos' },
                      { id: 'completed', label: 'Completed' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAvailFilter(f.id)}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        availFilter === f.id ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleLabs.map((lab) => {
                const isDone = doneIds.includes(lab.id);
                return (
                  <div
                    key={lab.id}
                    className="bg-[#090e18] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between hover:border-white/25 transition-colors"
                  >
                    <div className="h-36 bg-[#0b1322] p-3.5 flex flex-col justify-between border-b border-white/8">
                      <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-400">
                        <span style={{ color: lab.accent }} className="font-bold">
                          INTERACTIVE SCIENCE SIMULATION
                        </span>
                        <span>{lab.duration}</span>
                      </div>

                      <div className="my-auto flex items-center justify-center">
                        {renderCardThumbnail(lab)}
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-400">
                        <span>
                          GRADE {lab.grade} · {lab.chapter}
                        </span>
                        <span>{lab.free ? 'OPEN DEMO' : 'OFFLINE READY'}</span>
                      </div>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-mono-num text-sky-400 font-bold">
                          {lab.lesson}
                        </div>
                        <h4 className="text-sm font-extrabold text-white mt-0.5 leading-snug">
                          {lab.title}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{lab.desc}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/6">
                        <button
                          type="button"
                          onClick={() => toggleDone(lab.id)}
                          className={`text-[11px] flex items-center gap-1.5 cursor-pointer ${
                            isDone ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {!lab.free && !isDone && <Lock className="w-3 h-3 text-amber-400" />}
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveLab(lab)}
                          className="px-3 py-1.5 rounded-lg bg-[#0070d1] hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Try Free</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* HIGH-CRAFT REALISTIC INTERACTIVE SIMULATION VIEW */}
      {activeLab && (
        <div className="absolute inset-0 z-20 bg-[#05080f] flex flex-col">
          <div className="px-5 py-3 border-b border-white/10 bg-[#0a101d] flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono-num text-emerald-400 font-bold">
                HTML5 INTERACTIVE LAB · GRADE {activeLab.grade}
              </span>
              <h4 className="text-base sm:text-lg font-extrabold text-white">{activeLab.title}</h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveLab(null)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>{lang === 'ar' ? 'رجوع للمعمل' : 'Back to Labs'}</span>
            </button>
          </div>

          <div className="flex-1 p-4 sm:p-6 flex items-center justify-center overflow-auto">
            {/* 1. SUNDIAL QUEST */}
            {activeLab.id === 'sundial' && (
              <div className="max-w-3xl w-full bg-[#09111f] border border-white/14 rounded-2xl overflow-hidden shadow-2xl">
                <div className="px-4 py-2.5 bg-[#0c1629] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {['1. Build', '2. Sky', '3. Catch', '4. Rules', '5. Quiz'].map((st, idx) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSundialStep(idx)}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                          sundialStep === idx ? 'bg-[#0ea5e9] text-slate-950' : 'bg-white/8 text-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <div className="font-mono-num text-xs text-amber-300 font-bold">
                    ★ {sundialScore} / 15
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {sundialStep === 4 ? (
                    <div className="p-5 rounded-xl bg-[#050b16] border border-white/10 space-y-3">
                      <div className="text-base font-extrabold text-white">
                        Quiz: Why does a shadow become shortest at 12:00 PM noon?
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          'Because the Sun is directly overhead at its highest point',
                          'Because clouds block sunlight',
                          'Because Earth stops rotating',
                          'Because temperature drops',
                        ].map((opt, idx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setSundialQuizAns(idx);
                              if (idx === 0) setSundialScore(15);
                            }}
                            className={`p-3 rounded-xl border text-start text-xs font-bold cursor-pointer ${
                              sundialQuizAns === idx
                                ? idx === 0
                                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                  : 'bg-rose-500/20 border-rose-400 text-rose-300'
                                : 'bg-white/6 border-white/10 text-slate-200'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <svg viewBox="0 0 760 300" className="w-full rounded-xl border border-white/10">
                        <defs>
                          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={sunHour < 8 || sunHour > 16 ? '#1e1b4b' : '#0b3866'} />
                            <stop offset="100%" stopColor="#1e293b" />
                          </linearGradient>
                          <radialGradient id="sunGlow">
                            <stop offset="0%" stopColor="#fef08a" />
                            <stop offset="45%" stopColor="#f59e0b" />
                            <stop offset="100%" stopColor="rgba(245,158,11,0)" />
                          </radialGradient>
                        </defs>
                        <rect width="760" height="300" fill="url(#skyGrad)" />

                        {/* Drifting layered clouds */}
                        <g fill="rgba(255,255,255,0.14)">
                          <ellipse cx="220" cy="78" rx="58" ry="18" />
                          <ellipse cx="250" cy="70" rx="36" ry="16" />
                          <ellipse cx="545" cy="92" rx="64" ry="20" />
                          <ellipse cx="515" cy="84" rx="40" ry="16" />
                        </g>

                        {/* Ecliptic dashed trajectory */}
                        <path
                          d="M 120 230 Q 380 -120 640 230"
                          fill="none"
                          stroke="rgba(251,191,36,0.35)"
                          strokeWidth="2"
                          strokeDasharray="6 6"
                        />

                        {/* Layered desert horizon hills */}
                        <path d="M 0 245 Q 190 198 380 232 T 760 228 L 760 300 L 0 300 Z" fill="#131c2e" />
                        <path d="M 0 258 L 760 258 L 760 300 L 0 300 Z" fill="#0d1322" />

                        <text x="26" y="246" fill="#94a3b8" fontSize="12" fontWeight="700">
                          WEST · 6 PM
                        </text>
                        <text x="650" y="246" fill="#94a3b8" fontSize="12" fontWeight="700">
                          EAST · 6 AM
                        </text>

                        {/* Radial glowing Sun */}
                        <circle cx={sunSvgX} cy={sunSvgY} r="44" fill="url(#sunGlow)" />
                        <circle cx={sunSvgX} cy={sunSvgY} r="19" fill="#fde047" />

                        {/* Brass Sundial Pedestal & Dial Face */}
                        <ellipse cx="380" cy="256" rx="95" ry="22" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
                        <ellipse cx="380" cy="252" rx="82" ry="17" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1" />

                        {/* Exact cast shadow polygon */}
                        <polygon
                          points={`376,252 384,252 ${380 + shadowDir * shadowPixels},${252 + (shadowDir === -1 ? -4 : 4)}`}
                          fill="rgba(2,6,23,0.9)"
                        />

                        {/* Upright Brass Gnomon Pointer */}
                        <line x1="380" y1="252" x2="380" y2="196" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
                        <circle cx="380" cy="196" r="4" fill="#fef08a" />
                      </svg>

                      <div className="bg-[#060b16] border border-white/10 rounded-xl p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between text-xs font-mono-num">
                          <span className="text-amber-300 font-bold">
                            Solar Time: {formatSolarTime(sunHour)}
                          </span>
                          <span className="text-sky-300 font-bold">
                            Direction: {sunHour < 12 ? 'Westward' : sunHour > 12 ? 'Eastward' : 'Overhead'} · Length: {shadowCm} cm
                          </span>
                        </div>
                        <input
                          type="range"
                          min={6}
                          max={18}
                          step={0.25}
                          value={sunHour}
                          onChange={(e) => setSunHour(Number(e.target.value))}
                          className="w-full accent-amber-400"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 2. MEASURING GROUND TEMPERATURE IN SUN & SHADE */}
            {activeLab.id === 'ground-temp' && (
              <div className="max-w-3xl w-full bg-[#09111f] border border-white/14 rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'thermometer', label: 'Glass Thermometer', Icon: Thermometer },
                      { id: 'ir', label: 'Radiation Thermometer', Icon: Sparkles },
                      { id: 'hand', label: 'Your Hand', Icon: Hand },
                    ] as const
                  ).map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setProbeTool(tool.id)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                        probeTool === tool.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-white/6 border-white/10 text-slate-300'
                      }`}
                    >
                      <tool.Icon className="w-4 h-4" />
                      <span>{tool.label}</span>
                    </button>
                  ))}
                </div>

                {/* Split Sunny Ground vs Tree Shade Visual Experiment */}
                <svg viewBox="0 0 720 260" className="w-full rounded-xl border border-white/10">
                  {/* Left: Sunny Place */}
                  <rect x="0" y="0" width="360" height="260" fill="#182b49" />
                  <circle cx="80" cy="54" r="30" fill="#fbbf24" />
                  <line x1="80" y1="90" x2="180" y2="198" stroke="rgba(251,191,36,0.28)" strokeWidth="26" />
                  <rect x="0" y="196" width="360" height="64" fill="#d97706" />
                  <text x="18" y="242" fill="#fef3c7" fontSize="13" fontWeight="800">
                    SUNNY GROUND (Direct Sunlight)
                  </text>

                  {/* Right: Shady Place under Leafy Tree */}
                  <rect x="360" y="0" width="360" height="260" fill="#0d1b30" />
                  <rect x="595" y="100" width="24" height="100" fill="#5c4033" />
                  <circle cx="605" cy="78" r="56" fill="#065f46" />
                  <circle cx="565" cy="96" r="40" fill="#047857" />
                  <circle cx="645" cy="96" r="40" fill="#047857" />
                  <rect x="360" y="196" width="360" height="64" fill="#334155" />
                  <ellipse cx="520" cy="208" rx="115" ry="12" fill="rgba(2,6,23,0.6)" />
                  <text x="382" y="242" fill="#bae6fd" fontSize="13" fontWeight="800">
                    SHADY GROUND (Under Tree Canopy)
                  </text>

                  {/* Active Measurement Tool Positioned Directly in Selected Spot */}
                  <g transform={`translate(${probePlace === 'sun' ? 175 : 515}, 125)`}>
                    {probeTool === 'thermometer' && (
                      <>
                        <rect x="-8" y="-36" width="16" height="92" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                        <circle cx="0" cy="60" r="13" fill="#ef4444" />
                        <rect
                          x="-3.5"
                          y={probePlace === 'sun' ? -20 : 22}
                          width="7"
                          height={probePlace === 'sun' ? 80 : 38}
                          rx="3"
                          fill="#ef4444"
                        />
                      </>
                    )}
                    {probeTool === 'ir' && (
                      <>
                        <rect x="-26" y="-22" width="52" height="32" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                        <rect x="-18" y="-14" width="36" height="16" rx="3" fill="#0f172a" />
                        <text x="0" y="-2" textAnchor="middle" fill="#34d399" fontSize="9" fontWeight="800">
                          {probePlace === 'sun' ? '43.5°C' : '24.0°C'}
                        </text>
                        <line x1="0" y1="12" x2="0" y2="70" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 3" />
                        <circle cx="0" cy="70" r="4" fill="#f43f5e" />
                      </>
                    )}
                    {probeTool === 'hand' && (
                      <g>
                        <rect x="-18" y="10" width="36" height="34" rx="10" fill="#fbbf24" />
                        <text x="0" y="64" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                          {probePlace === 'sun' ? 'Feels Very Hot!' : 'Feels Cool'}
                        </text>
                      </g>
                    )}
                  </g>
                </svg>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProbePlace('sun')}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 cursor-pointer ${
                      probePlace === 'sun'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-white/6 border-white/10 text-slate-300'
                    }`}
                  >
                    <Sun className="w-4 h-4" /> Place Tool in Sunny Soil
                  </button>
                  <button
                    type="button"
                    onClick={() => setProbePlace('shade')}
                    className={`p-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 cursor-pointer ${
                      probePlace === 'shade'
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-white/6 border-white/10 text-slate-300'
                    }`}
                  >
                    <Thermometer className="w-4 h-4" /> Place Tool in Shady Soil
                  </button>
                </div>
              </div>
            )}

            {/* 3. SOUND & VIBRATION LAB */}
            {activeLab.id === 'sound' && (
              <div className="max-w-3xl w-full bg-[#09111f] border border-white/14 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {['1. Throat', '2. Triangle', '3. Ruler', '4. Conclusion'].map((st, idx) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSoundStep(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          soundStep === idx ? 'bg-[#0ea5e9] text-slate-950' : 'bg-white/8 text-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSoundMuted((m) => !m)}
                    className="px-3 py-1 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {soundMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>{soundMuted ? 'Sound Off' : 'Sound On'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  {/* Interactive Apparatus */}
                  <div className="h-52 rounded-xl bg-[#050b16] border border-white/10 p-4 flex flex-col items-center justify-between">
                    <span
                      className={`text-[10px] font-mono-num px-2.5 py-0.5 rounded-full font-bold ${
                        isVibrating
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/8 text-slate-400'
                      }`}
                    >
                      {isVibrating ? 'VIBRATING · PRODUCING SOUND' : 'STILL · SILENT'}
                    </span>

                    <svg viewBox="0 0 220 120" className="w-full h-28">
                      {soundStep === 0 && (
                        <>
                          <path d="M 85 110 L 85 75 Q 72 52 90 25 Q 125 18 135 50 L 135 110" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
                          <ellipse
                            cx="110"
                            cy="78"
                            rx={isVibrating ? 16 : 10}
                            ry="6"
                            fill={isVibrating ? '#22d3ee' : '#475569'}
                          />
                          {isVibrating && (
                            <circle cx="110" cy="78" r="26" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />
                          )}
                        </>
                      )}
                      {soundStep === 1 && (
                        <>
                          <polygon
                            points="110,16 62,98 158,98"
                            fill="none"
                            stroke={isVibrating ? '#fbbf24' : '#94a3b8'}
                            strokeWidth="5"
                            strokeLinejoin="round"
                          />
                          {isVibrating && (
                            <circle cx="110" cy="68" r="46" fill="none" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="2" />
                          )}
                        </>
                      )}
                      {soundStep >= 2 && (
                        <>
                          <rect x="20" y="75" width="90" height="35" fill="#334155" />
                          <line
                            x1="50"
                            y1="74"
                            x2={120 + (100 - soundHz) * 0.75}
                            y2={isVibrating ? 62 : 74}
                            stroke="#22d3ee"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                          <circle cx="95" cy="74" r="5" fill="#fbbf24" />
                        </>
                      )}
                    </svg>

                    <button
                      type="button"
                      onClick={() => triggerAcousticVibration(soundStep === 1 ? 1.4 : 1)}
                      className="px-4 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      {soundStep === 0
                        ? 'Speak / Hum Now'
                        : soundStep === 1
                          ? 'Strike Triangle'
                          : 'Pluck Vibrating Ruler'}
                    </button>
                  </div>

                  {/* Oscilloscope + Pitch Slider */}
                  <div className="h-52 rounded-xl bg-[#050b16] border border-white/10 p-4 flex flex-col justify-between">
                    <div className="flex justify-between text-xs font-mono-num text-cyan-300">
                      <span>Oscilloscope Wave</span>
                      <span>{soundHz * 10} Hz</span>
                    </div>
                    <svg viewBox="0 0 260 80" className="w-full h-24">
                      <path
                        d={`M 0 40 Q 20 ${40 - (isVibrating ? soundHz * 0.45 : 8)}, 40 40 T 80 40 T 120 40 T 160 40 T 200 40 T 240 40 T 260 40`}
                        fill="none"
                        stroke={isVibrating ? '#22d3ee' : '#475569'}
                        strokeWidth="3"
                      />
                    </svg>
                    <input
                      type="range"
                      min={15}
                      max={95}
                      value={soundHz}
                      onChange={(e) => setSoundHz(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 4. LETS EXPAND BUTTERFLY TERRARIUM */}
            {activeLab.id === 'butterfly' && (
              <div className="max-w-3xl w-full bg-[#09111f] border border-white/14 rounded-2xl p-5 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    '01 · Preparation',
                    '02 · Daily Care',
                    '03 · Pupa Stage',
                    '04 · Adult Butterfly',
                  ].map((st, idx) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setButterflyStep(idx);
                        if (idx < 3) setLidOpen(false);
                      }}
                      className={`py-2 px-2 rounded-lg text-xs font-bold cursor-pointer ${
                        butterflyStep === idx ? 'bg-sky-500 text-slate-950' : 'bg-white/8 text-slate-300'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {/* Interactive Ventilated Glass Box Visual */}
                <svg viewBox="0 0 640 220" className="w-full rounded-xl bg-[#050b16] border border-white/10">
                  <rect x="140" y="34" width="360" height="160" rx="14" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" strokeWidth="2.5" />
                  {/* Breathable Lid */}
                  <rect
                    x="132"
                    y={lidOpen ? 8 : 26}
                    width="376"
                    height="12"
                    rx="4"
                    fill="#334155"
                    transform={lidOpen ? 'rotate(-14 132 26)' : undefined}
                  />
                  {/* Twig & Green Leaves inside box */}
                  <line x1="170" y1="168" x2="465" y2="85" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
                  <ellipse cx="260" cy="145" rx="34" ry="14" fill="#16a34a" />
                  {leavesFed > 1 && <ellipse cx="330" cy="126" rx="36" ry="15" fill="#22c55e" />}

                  {butterflyStep === 0 && (
                    <>
                      <circle cx="255" cy="144" r="4" fill="#fef08a" />
                      <circle cx="266" cy="147" r="4" fill="#fef08a" />
                      <text x="320" y="212" textAnchor="middle" fill="#bae6fd" fontSize="12">
                        Eggs placed gently inside ventilated box
                      </text>
                    </>
                  )}
                  {butterflyStep === 1 && (
                    <>
                      <rect x="295" y="114" width={36 + leavesFed * 8} height="13" rx="6" fill="#84cc16" />
                      {misted && (
                        <g fill="#38bdf8">
                          <circle cx="230" cy="75" r="3" />
                          <circle cx="280" cy="95" r="3" />
                          <circle cx="345" cy="70" r="3" />
                        </g>
                      )}
                    </>
                  )}
                  {butterflyStep === 2 && (
                    <path d="M 390 106 Q 405 128 394 152 Q 382 142 390 106 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="2" />
                  )}
                  {butterflyStep === 3 && (
                    <g transform={`translate(${lidOpen ? 460 : 330}, ${lidOpen ? 48 : 98})`}>
                      <ellipse cx="-12" cy="0" rx="16" ry="10" fill="#f59e0b" />
                      <ellipse cx="12" cy="0" rx="16" ry="10" fill="#f59e0b" />
                      <rect x="-2" y="-12" width="4" height="24" rx="2" fill="#0f172a" />
                    </g>
                  )}
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {butterflyStep === 1 && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setLeavesFed((c) => Math.min(3, c + 1))}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold cursor-pointer"
                      >
                        + Add Fresh Leaf
                      </button>
                      <button
                        type="button"
                        onClick={() => setMisted(true)}
                        className="px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-bold cursor-pointer"
                      >
                        Mist Water
                      </button>
                    </div>
                  )}
                  {butterflyStep === 3 && (
                    <button
                      type="button"
                      onClick={() => setLidOpen((v) => !v)}
                      className="px-4 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold cursor-pointer"
                    >
                      {lidOpen ? 'Butterfly Released!' : 'Lift Lid & Release Butterfly'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setLeavesFed(1);
                      setMisted(false);
                      setLidOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-slate-300 flex items-center gap-1 cursor-pointer ms-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>
              </div>
            )}

            {/* 5. HOW LIZARDS BEHAVE */}
            {activeLab.id === 'lizards' && (
              <div className="max-w-3xl w-full bg-[#09111f] border border-white/14 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setLizardTab('scene')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        lizardTab === 'scene' ? 'bg-violet-400 text-slate-950' : 'bg-white/8 text-slate-300'
                      }`}
                    >
                      Interactive Desert Lab
                    </button>
                    <button
                      type="button"
                      onClick={() => setLizardTab('quiz')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        lizardTab === 'quiz' ? 'bg-violet-400 text-slate-950' : 'bg-white/8 text-slate-300'
                      }`}
                    >
                      Quick Quiz
                    </button>
                  </div>
                  <span className="font-mono-num text-xs text-amber-300 font-bold">
                    Rock Temp: {lizardWeather === 'summer' ? '46 °C' : '16 °C'}
                  </span>
                </div>

                {lizardTab === 'quiz' ? (
                  <div className="p-5 rounded-xl bg-[#050b16] border border-white/10 space-y-3">
                    <div className="text-sm font-bold text-white">
                      Why does the Starred Agama lizard look for shaded areas during hot summer days?
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'To keep its body cool (Behavioral adaptation)',
                        'To freeze its blood',
                        'To hunt polar bears',
                        'To change into a butterfly',
                      ].map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setLizardQuizAns(idx)}
                          className={`p-3 rounded-lg border text-start text-xs font-bold cursor-pointer ${
                            lizardQuizAns === idx
                              ? idx === 0
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                : 'bg-rose-500/20 border-rose-400 text-rose-300'
                              : 'bg-white/6 border-white/10 text-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <svg viewBox="0 0 640 220" className="w-full rounded-xl border border-white/10">
                      <rect
                        width="640"
                        height="220"
                        fill={lizardWeather === 'summer' ? '#1e293b' : '#0f172a'}
                      />
                      {lizardWeather === 'summer' ? (
                        <circle cx="530" cy="52" r="28" fill="#f59e0b" />
                      ) : (
                        <g fill="#94a3b8">
                          <ellipse cx="510" cy="58" rx="48" ry="18" />
                          <ellipse cx="540" cy="52" rx="34" ry="18" />
                        </g>
                      )}
                      {/* Desert Sandstone Rock & Shaded Crevice */}
                      <path d="M 140 200 L 210 112 L 420 112 L 480 200 Z" fill="#78350f" />
                      <path d="M 170 200 L 245 148 L 325 200 Z" fill="#090d16" />

                      {/* Lizard moving between shade crevice (summer) and sunlit rock top (winter) */}
                      <g
                        transform={`translate(${lizardWeather === 'summer' ? 235 : 300}, ${
                          lizardWeather === 'summer' ? 176 : 96
                        })`}
                      >
                        <ellipse cx="0" cy="0" rx="28" ry="8" fill="#a3e635" />
                        <circle cx="28" cy="-2" r="7" fill="#84cc16" />
                        <line x1="-26" y1="0" x2="-58" y2="6" stroke="#84cc16" strokeWidth="4" strokeLinecap="round" />
                      </g>
                    </svg>

                    <div className="flex gap-3 justify-center">
                      <button
                        type="button"
                        onClick={() => setLizardWeather('summer')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                          lizardWeather === 'summer' ? 'bg-amber-400 text-slate-950' : 'bg-white/8 text-slate-300'
                        }`}
                      >
                        Situation 1: Hot Summer Noon
                      </button>
                      <button
                        type="button"
                        onClick={() => setLizardWeather('winter')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                          lizardWeather === 'winter' ? 'bg-sky-400 text-slate-950' : 'bg-white/8 text-slate-300'
                        }`}
                      >
                        Situation 2: Cool Winter Morning
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 6. SIMPLE ELECTRIC CIRCUIT */}
            {activeLab.id === 'circuit' && (
              <div className="max-w-2xl w-full bg-[#09111f] border border-white/14 rounded-2xl p-6 space-y-5 text-center">
                <svg viewBox="0 0 480 210" className="w-full rounded-xl bg-[#050b16] border border-white/10">
                  {/* Copper Circuit Loop */}
                  <path
                    d="M 100 50 L 380 50 L 380 160 L 290 160"
                    fill="none"
                    stroke={circuitClosed ? '#f59e0b' : '#475569'}
                    strokeWidth="5"
                  />
                  <path
                    d="M 210 160 L 100 160 L 100 50"
                    fill="none"
                    stroke={circuitClosed ? '#f59e0b' : '#475569'}
                    strokeWidth="5"
                  />
                  {/* Battery */}
                  <rect x="76" y="84" width="48" height="44" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                  <text x="100" y="110" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="800">
                    {voltage}V Cell
                  </text>
                  {/* Knife Switch */}
                  <circle cx="215" cy="160" r="5" fill="#e2e8f0" />
                  <circle cx="285" cy="160" r="5" fill="#e2e8f0" />
                  <line
                    x1="215"
                    y1="160"
                    x2="285"
                    y2={circuitClosed ? 160 : 126}
                    stroke="#38bdf8"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  {/* Light Bulb */}
                  {circuitClosed && (
                    <circle cx="240" cy="50" r={28 + voltage * 3} fill="rgba(251,191,36,0.28)" />
                  )}
                  <circle
                    cx="240"
                    cy="50"
                    r="18"
                    fill={circuitClosed ? '#fde047' : '#334155'}
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-mono-num">
                    <span>Voltage:</span>
                    {[1.5, 3, 6].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVoltage(v)}
                        className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                          voltage === v ? 'bg-sky-500 text-slate-950' : 'bg-white/8 text-slate-300'
                        }`}
                      >
                        {v}V
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCircuitClosed((v) => !v)}
                    className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    {circuitClosed ? 'Open Switch (OFF)' : 'Close Switch (ON)'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Authentic LAB | PPT Contact Footer matching image_89264901.png */}
      <div className="px-4 py-2 border-t border-white/10 bg-[#070b13] text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span className="font-bold text-slate-300">
          L<span className="text-sky-400">Λ</span>B | PPT · © 2026 PPT Co.
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[10px] font-mono-num text-slate-500">CONTACT DEVELOPERS:</span>
          <a
            href="https://wa.me/201021322693"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-bold hover:bg-emerald-500/25"
          >
            WhatsApp: 01021322693
          </a>
          <a
            href="https://facebook.com/pptco"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/35 text-sky-300 font-bold hover:bg-sky-500/25"
          >
            Facebook Page
          </a>
        </div>
      </div>
    </div>
  );
}
