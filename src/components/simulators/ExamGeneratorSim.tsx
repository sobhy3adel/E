import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  Eye,
  FileText,
  Layers,
  Minus,
  Plus,
  Presentation,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { UiLang } from '../../data/products';

interface ExamGeneratorSimProps {
  lang: UiLang;
}

interface McqItem {
  id: number;
  grade: 'Grade 4' | 'Grade 5' | 'Prep 1';
  q: string;
  opts: string[];
  ansIdx: number;
}

interface TfItem {
  id: number;
  grade: 'Grade 4' | 'Grade 5' | 'Prep 1';
  q: string;
  ans: boolean;
}

interface TermItem {
  id: number;
  grade: 'Grade 4' | 'Grade 5' | 'Prep 1';
  q: string;
  term: string;
}

const MCQ_BANK: McqItem[] = [
  {
    id: 1,
    grade: 'Grade 4',
    q: 'All of the following are forms of adaptation in the fennec fox, except ......',
    opts: ['Large cooling ears', 'Sandy-colored fur', 'Thick white blubber', 'Panting like dogs'],
    ansIdx: 2,
  },
  {
    id: 2,
    grade: 'Grade 4',
    q: 'The main control center of the nervous system is the ......',
    opts: ['Spinal cord', 'Brain', 'Sensory nerves', 'Diaphragm'],
    ansIdx: 1,
  },
  {
    id: 3,
    grade: 'Grade 4',
    q: 'Which surface reflects light rays regularly in one direction?',
    opts: ['Wood plank', 'Wool cloth', 'Plane mirror', 'Brick wall'],
    ansIdx: 2,
  },
  {
    id: 4,
    grade: 'Grade 5',
    q: 'All of the following are considered matter, except ......',
    opts: ['Air', 'Light', 'Sand', 'Table salt'],
    ansIdx: 1,
  },
  {
    id: 5,
    grade: 'Grade 5',
    q: 'Green plants absorb water and mineral salts from soil through ......',
    opts: ['Stomata', 'Root hairs', 'Phloem', 'Petals'],
    ansIdx: 1,
  },
  {
    id: 6,
    grade: 'Prep 1',
    q: 'Energy stored inside food, fuel, and dry electric cells is ...... energy.',
    opts: ['Chemical', 'Kinetic', 'Light', 'Sound'],
    ansIdx: 0,
  },
];

const TF_BANK: TfItem[] = [
  {
    id: 101,
    grade: 'Grade 4',
    q: 'Camouflage helps animals blend into their environment to hide from predators.',
    ans: true,
  },
  {
    id: 102,
    grade: 'Grade 5',
    q: 'Liquid matter has a definite volume and an indefinite shape.',
    ans: true,
  },
  {
    id: 103,
    grade: 'Prep 1',
    q: 'Light travels through transparent objects in curved lines.',
    ans: false,
  },
  {
    id: 104,
    grade: 'Grade 4',
    q: 'The diaphragm moves upward during the inhalation process.',
    ans: false,
  },
];

const TERM_BANK: TermItem[] = [
  {
    id: 201,
    grade: 'Grade 5',
    q: 'The process by which a green plant makes its own food using sunlight.',
    term: 'Photosynthesis process',
  },
  {
    id: 202,
    grade: 'Grade 4',
    q: 'A characteristic that helps living organisms survive and reproduce in their habitat.',
    term: 'Adaptation',
  },
  {
    id: 203,
    grade: 'Prep 1',
    q: 'Everything that has mass and occupies a space.',
    term: 'Matter',
  },
  {
    id: 204,
    grade: 'Grade 4',
    q: 'The organ that processes sensory messages and sends instructions to the body.',
    term: 'Brain',
  },
];

export function ExamGeneratorSim({ lang }: ExamGeneratorSimProps) {
  const [step, setStep] = useState<'sources' | 'models' | 'header' | 'preview'>('models');
  const [grade, setGrade] = useState<'Grade 4' | 'Grade 5' | 'Prep 1'>('Grade 4');
  const [selectedSources, setSelectedSources] = useState<string[]>([
    'ElMoasser',
    'School Book',
    'Concept 1.1',
  ]);
  const [modelsCount, setModelsCount] = useState<number>(4);
  const [edition, setEdition] = useState<'exam' | 'revision'>('exam');
  const [preset, setPreset] = useState<'quick' | 'monthly' | 'midterm' | 'final'>('monthly');

  const [mcqCount, setMcqCount] = useState<number>(4);
  const [tfCount, setTfCount] = useState<number>(2);
  const [termCount, setTermCount] = useState<number>(2);

  const [teacherName, setTeacherName] = useState<string>('Mr. Sobhy Adel');
  const [schoolName, setSchoolName] = useState<string>('PPT Science Academy');
  const [watermarkText, setWatermarkText] = useState<string>('PPT SCIENCE');
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.12);

  const [activeModel, setActiveModel] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  const modelLetters = (['A', 'B', 'C', 'D'] as const).slice(0, modelsCount);

  // Genuine deterministic per-model shuffle for both question order AND option order
  const activePaper = useMemo(() => {
    const modelShift = activeModel.charCodeAt(0) - 65;

    const mcqs = [...MCQ_BANK.slice(modelShift), ...MCQ_BANK.slice(0, modelShift)]
      .slice(0, mcqCount)
      .map((item, qIdx) => {
        const optShift = (modelShift + qIdx) % item.opts.length;
        const rotatedOpts = item.opts.map(
          (_, idx) => item.opts[(idx + optShift) % item.opts.length]
        );
        const newAnsIdx = (item.ansIdx - optShift + item.opts.length) % item.opts.length;
        return { ...item, opts: rotatedOpts, newAnsIdx };
      });

    const tfs = [...TF_BANK.slice(modelShift % TF_BANK.length), ...TF_BANK.slice(0, modelShift % TF_BANK.length)].slice(
      0,
      tfCount
    );

    const terms = [
      ...TERM_BANK.slice(modelShift % TERM_BANK.length),
      ...TERM_BANK.slice(0, modelShift % TERM_BANK.length),
    ].slice(0, termCount);

    const totalMarks = mcqs.length + tfs.length + terms.length;
    return { mcqs, tfs, terms, totalMarks };
  }, [activeModel, mcqCount, tfCount, termCount]);

  const applyPreset = (next: 'quick' | 'monthly' | 'midterm' | 'final') => {
    setPreset(next);
    if (next === 'quick') {
      setMcqCount(3);
      setTfCount(1);
      setTermCount(1);
    } else if (next === 'monthly') {
      setMcqCount(4);
      setTfCount(2);
      setTermCount(2);
    } else if (next === 'midterm') {
      setMcqCount(5);
      setTfCount(3);
      setTermCount(3);
    } else {
      setMcqCount(6);
      setTfCount(4);
      setTermCount(4);
    }
  };

  const toggleSource = (name: string) => {
    setSelectedSources((prev) =>
      prev.includes(name) ? (prev.length > 1 ? prev.filter((x) => x !== name) : prev) : [...prev, name]
    );
  };

  const triggerSimulatedExport = (fmt: string) => {
    setExportToast(
      lang === 'ar'
        ? `تم تجهيز ${modelsCount} نماذج بصيغة ${fmt} + نموذج الإجابة بنجاح`
        : `${modelsCount} shuffled model(s) + answer key exported as ${fmt}`
    );
    window.setTimeout(() => setExportToast(null), 3200);
  };

  return (
    <div className="w-full h-full bg-[#060a12] text-slate-100 flex flex-col overflow-hidden">
      {/* Authentic Exam Generator Header */}
      <div className="px-4 sm:px-6 py-3 bg-[#0a101d] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#0d172a] border border-sky-400/40 flex items-center justify-center text-sky-400 font-display-en font-extrabold text-xs">
            EX
          </div>
          <span className="font-display-en font-extrabold tracking-wide text-white text-sm sm:text-base">
            EXAM GENERATOR
          </span>
          <button
            type="button"
            onClick={() =>
              setGrade((g) => (g === 'Grade 4' ? 'Grade 5' : g === 'Grade 5' ? 'Prep 1' : 'Grade 4'))
            }
            className="px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold cursor-pointer"
          >
            {grade} · Science
          </button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'sources', ar: '01. المصادر', en: '01. Sources' },
              { id: 'models', ar: '02. النماذج', en: '02. Models' },
              { id: 'header', ar: '03. الأسئلة والورقة', en: '03. Counts & Header' },
              { id: 'preview', ar: '04. المعاينة والتصدير', en: '04. Export' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStep(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                step === t.id
                  ? 'bg-[#0070d1] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/6'
              }`}
            >
              {lang === 'ar' ? t.ar : t.en}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6">
        {step === 'sources' && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  {lang === 'ar' ? '01. اختار المصادر والدروس' : '01. Select Sources & Units'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === 'ar'
                    ? 'علّم على الكتب والمفاهيم اللي عايز تسحب منها أسئلة Science بالإنجليزي'
                    : 'Choose curriculum books and concepts for the English Science question pool'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep('models')}
                className="px-4 py-2 rounded-lg bg-[#0070d1] hover:bg-sky-500 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                {lang === 'ar' ? 'التالي ←' : 'Next →'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'ElMoasser', count: '68 Qs', sub: 'Unit 1 · Living Systems & Adaptation' },
                { key: 'School Book', count: '44 Qs', sub: 'Official Ministry Assessment Pool' },
                { key: 'Concept 1.1', count: '36 Qs', sub: 'Adaptation, Senses & Survival' },
                { key: 'Concept 1.2', count: '30 Qs', sub: 'Matter, Light & Energy Flow' },
              ].map((src) => {
                const active = selectedSources.includes(src.key);
                return (
                  <button
                    key={src.key}
                    type="button"
                    onClick={() => toggleSource(src.key)}
                    className={`p-4 rounded-xl border text-start transition-colors cursor-pointer flex items-center justify-between ${
                      active
                        ? 'bg-[#0b172c] border-[#0070d1]'
                        : 'bg-[#0b111e] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#111b30] flex items-center justify-center text-sky-400">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{src.key}</div>
                        <div className="text-xs text-slate-400">
                          {src.sub} · {src.count}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        active ? 'bg-[#0070d1] border-[#0070d1] text-white' : 'border-slate-600'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'models' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="text-center space-y-1.5">
              <h3 className="text-2xl font-extrabold text-white">
                {lang === 'ar' ? 'عدد النماذج' : 'Shuffled Models Count'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                {lang === 'ar'
                  ? 'نسخة موحدة أو لحد 4 نماذج مختلفة (A–D) مع تبديل الأسئلة والاختيارات تلقائياً'
                  : '1 unified sheet or up to 4 shuffled versions (A–D) with matched answer keys'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                {
                  count: 1,
                  letters: ['A'],
                  ar: 'نموذج واحد موحد',
                  en: '1 Unified Model',
                  descAr: 'ورقة واحدة بنفس الترتيب لكل الطلبة.',
                  descEn: 'Single unified order for all students.',
                },
                {
                  count: 2,
                  letters: ['A', 'B'],
                  ar: '2 نماذج مختلفة',
                  en: '2 Models (A & B)',
                  descAr: 'تبديل ترتيب الأسئلة والاختيارات (A, B).',
                  descEn: 'Shuffled question & option order (A, B).',
                },
                {
                  count: 3,
                  letters: ['A', 'B', 'C'],
                  ar: '3 نماذج مختلفة',
                  en: '3 Models (A–C)',
                  descAr: 'تبديل ترتيب الأسئلة والاختيارات (A, B, C).',
                  descEn: '3 distinct shuffled exams (A, B, C).',
                },
                {
                  count: 4,
                  letters: ['A', 'B', 'C', 'D'],
                  ar: '4 نماذج مختلفة',
                  en: '4 Models (A–D)',
                  descAr: 'تبديل ترتيب الأسئلة والاختيارات + 4 نماذج إجابة.',
                  descEn: '4 shuffled models + 4 answer keys.',
                },
              ].map((card) => {
                const selected = modelsCount === card.count;
                return (
                  <button
                    key={card.count}
                    type="button"
                    onClick={() => {
                      setModelsCount(card.count);
                      setActiveModel('A');
                    }}
                    className={`p-5 rounded-2xl border text-start transition-colors cursor-pointer flex flex-col justify-between gap-6 ${
                      selected
                        ? 'bg-[#07182d] border-[#0070d1]'
                        : 'bg-[#0a101d] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {card.letters.map((l) => (
                        <span
                          key={l}
                          className={`w-8 h-8 rounded-lg font-display-en font-extrabold text-sm flex items-center justify-center ${
                            selected ? 'bg-[#0070d1] text-white' : 'bg-white/8 text-slate-300'
                          }`}
                        >
                          {l}
                        </span>
                      ))}
                    </div>

                    <div>
                      <div className="text-base font-extrabold text-white">
                        {lang === 'ar' ? card.ar : card.en}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {lang === 'ar' ? card.descAr : card.descEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep('header')}
                className="px-5 py-2.5 rounded-lg bg-[#0070d1] hover:bg-sky-500 text-white text-sm font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'التالي: النوع وبيانات الورقة ←' : 'Next: Counts & Header →'}
              </button>
            </div>
          </div>
        )}

        {step === 'header' && (
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-extrabold text-white">
                {lang === 'ar'
                  ? 'عدد الأسئلة وبيانات الورقة والعلامة المائية'
                  : 'Question Counts, Branding & Watermark'}
              </h3>
              <button
                type="button"
                onClick={() => setStep('preview')}
                className="px-4 py-2 rounded-lg bg-[#0070d1] hover:bg-sky-500 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                {lang === 'ar' ? 'عاين الورقة والتصدير ←' : 'Preview & Export →'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Edition & Question Counts */}
              <div className="bg-[#0b111e] border border-white/10 rounded-xl p-4 space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEdition('exam')}
                    className={`py-2.5 rounded-lg text-xs font-bold cursor-pointer ${
                      edition === 'exam' ? 'bg-[#0070d1] text-white' : 'bg-white/6 text-slate-300'
                    }`}
                  >
                    {lang === 'ar' ? 'امتحان بدرجات ووقت' : 'Exam (With Marks)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEdition('revision')}
                    className={`py-2.5 rounded-lg text-xs font-bold cursor-pointer ${
                      edition === 'revision' ? 'bg-[#0070d1] text-white' : 'bg-white/6 text-slate-300'
                    }`}
                  >
                    {lang === 'ar' ? 'شيت مراجعة' : 'Revision Sheet'}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(['quick', 'monthly', 'midterm', 'final'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className={`py-1.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                        preset === p ? 'bg-white text-slate-950' : 'bg-white/6 text-slate-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                {/* Custom Counts per Question Type */}
                <div className="space-y-2 pt-2 border-t border-white/8">
                  {[
                    {
                      label: 'Q1. Choose the Correct Answer',
                      val: mcqCount,
                      max: MCQ_BANK.length,
                      set: setMcqCount,
                    },
                    {
                      label: 'Q2. Put (✓) or (✗)',
                      val: tfCount,
                      max: TF_BANK.length,
                      set: setTfCount,
                    },
                    {
                      label: 'Q3. Write the Scientific Term',
                      val: termCount,
                      max: TERM_BANK.length,
                      set: setTermCount,
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between text-xs bg-[#060a12] px-3 py-2 rounded-lg"
                    >
                      <span className="font-semibold text-slate-200">{row.label}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => row.set(Math.max(1, row.val - 1))}
                          className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-num font-bold w-4 text-center">{row.val}</span>
                        <button
                          type="button"
                          onClick={() => row.set(Math.min(row.max, row.val + 1))}
                          className="w-6 h-6 rounded bg-white/8 hover:bg-white/16 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Teacher Branding & Watermark */}
              <div className="bg-[#0b111e] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-slate-400">
                  {lang === 'ar' ? 'اسمك والمدرسة والعلامة المائية (عدّل براحتك)' : 'Teacher Branding & Watermark'}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="Teacher Name"
                    className="bg-[#060a12] border border-white/12 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                  />
                  <input
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="School / Center"
                    className="bg-[#060a12] border border-white/12 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                  />
                </div>
                <input
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="Watermark Text"
                  className="w-full bg-[#060a12] border border-white/12 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
                />
                <div className="pt-2 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>{lang === 'ar' ? 'شفافية العلامة المائية' : 'Watermark Opacity'}</span>
                    <span className="font-mono-num">{Math.round(watermarkOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.35}
                    step={0.01}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            {/* Export & Model Switcher */}
            <div className="bg-[#0b111e] border border-white/10 rounded-2xl p-4 space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Shuffle className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    {lang === 'ar'
                      ? 'بدّل بين النماذج وشوف الخلط الحقيقي:'
                      : 'Switch Shuffled Models:'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {modelLetters.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setActiveModel(m)}
                      className={`flex-1 py-2 rounded-lg font-display-en font-extrabold text-sm cursor-pointer ${
                        activeModel === m ? 'bg-[#0070d1] text-white' : 'bg-white/6 text-slate-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAnswers((v) => !v)}
                className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border cursor-pointer ${
                  showAnswers
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-white/6 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {showAnswers
                    ? lang === 'ar'
                      ? 'إخفاء نموذج الإجابة'
                      : 'Hide Answer Key'
                    : lang === 'ar'
                      ? 'عرض نموذج الإجابة'
                      : 'Show Answer Key'}
                </span>
              </button>

              <div className="space-y-2 pt-2 border-t border-white/8">
                <div className="text-xs font-bold text-slate-400">
                  {lang === 'ar' ? 'صيغ التصدير الجاهزة:' : 'Instant Export Formats:'}
                </div>
                <button
                  type="button"
                  onClick={() => triggerSimulatedExport('PDF A4')}
                  className="w-full py-2.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Export A4 PDF
                  </span>
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => triggerSimulatedExport('Word DOCX')}
                  className="w-full py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4" /> Export Word (DOCX)
                  </span>
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => triggerSimulatedExport('PowerPoint PPTX')}
                  className="w-full py-2.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Presentation className="w-4 h-4" /> Export PowerPoint (PPTX)
                  </span>
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>

              {exportToast && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-semibold flex items-start gap-2">
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{exportToast}</span>
                </div>
              )}
            </div>

            {/* Authentic English Science A4 Sheet Preview matching be_2.png */}
            <div
              dir="ltr"
              className="lg:col-span-2 bg-white text-slate-900 rounded-xl p-6 shadow-xl relative overflow-hidden font-display-en"
            >
              {watermarkText && (
                <div
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  style={{ opacity: watermarkOpacity }}
                >
                  <span className="text-4xl sm:text-5xl font-black text-sky-700 -rotate-24 select-none">
                    {watermarkText}
                  </span>
                </div>
              )}

              <div className="relative z-10 space-y-4">
                {/* Header */}
                <div className="bg-slate-900 text-white rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-2 border-l-4 border-sky-400">
                  <div>
                    <div className="font-extrabold text-sm">
                      {schoolName} · {grade} Science
                    </div>
                    <div className="text-[11px] text-slate-300">
                      {teacherName} ·{' '}
                      {edition === 'exam'
                        ? `${activePaper.totalMarks} Marks · 45 Min`
                        : 'Revision Worksheet'}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-sky-500 text-slate-950 font-black text-xs">
                    MODEL {activeModel}
                  </span>
                </div>

                {/* Q1 Choose */}
                <div className="space-y-2.5">
                  <div className="bg-[#e8f2fc] border-l-4 border-[#0070d1] px-3 py-1.5 flex items-center justify-between text-xs font-extrabold text-[#004f96]">
                    <span>Q1. Choose the Correct Answer</span>
                    <span>
                      {activePaper.mcqs.length} items · {activePaper.mcqs.length} marks
                    </span>
                  </div>

                  {activePaper.mcqs.map((item, qIdx) => (
                    <div key={item.id} className="border-b border-slate-200 pb-2">
                      <div className="text-xs font-bold text-slate-900 flex justify-between gap-2">
                        <span>
                          {qIdx + 1}. {item.q}
                        </span>
                        <span className="text-[10px] text-slate-500 shrink-0">[1m]</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                        {item.opts.map((opt, oIdx) => {
                          const isAns = showAnswers && oIdx === item.newAnsIdx;
                          return (
                            <div
                              key={opt}
                              className={`text-[11px] px-2 py-1 rounded font-medium ${
                                isAns
                                  ? 'bg-emerald-100 text-emerald-900 font-bold border border-emerald-400'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Q2 True or False */}
                <div className="space-y-2">
                  <div className="bg-[#e8f2fc] border-l-4 border-[#0070d1] px-3 py-1.5 flex items-center justify-between text-xs font-extrabold text-[#004f96]">
                    <span>Q2. Put (✓) or (✗)</span>
                    <span>
                      {activePaper.tfs.length} items · {activePaper.tfs.length} marks
                    </span>
                  </div>

                  {activePaper.tfs.map((item, idx) => (
                    <div
                      key={item.id}
                      className="text-xs font-medium text-slate-800 flex items-center justify-between border-b border-slate-100 pb-1.5"
                    >
                      <span>
                        {idx + 1}. {item.q}
                      </span>
                      <span
                        className={`font-mono-num text-xs font-bold px-2 ${
                          showAnswers ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {showAnswers ? (item.ans ? '( ✓ )' : '( ✗ )') : '(   )'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Q3 Scientific Term */}
                <div className="space-y-2">
                  <div className="bg-[#e8f2fc] border-l-4 border-[#0070d1] px-3 py-1.5 flex items-center justify-between text-xs font-extrabold text-[#004f96]">
                    <span>Q3. Write the Scientific Term</span>
                    <span>
                      {activePaper.terms.length} items · {activePaper.terms.length} marks
                    </span>
                  </div>

                  {activePaper.terms.map((item, idx) => (
                    <div
                      key={item.id}
                      className="text-xs font-medium text-slate-800 flex items-center justify-between gap-2 pb-1"
                    >
                      <span>
                        {idx + 1}. {item.q}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                        {showAnswers ? `[${item.term}]` : '( .................... )'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
