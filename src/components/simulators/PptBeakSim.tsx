import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Gamepad2,
  GraduationCap,
  Heart,
  HelpCircle,
  KeyRound,
  Layers,
  PenTool,
  Play,
  QrCode,
  Radio,
  Search,
  Send,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import type { UiLang } from '../../data/products';

interface PptBeakSimProps {
  lang: UiLang;
}

interface ExamUnit {
  id: string;
  title: string;
  grade: string;
  questionsCount: number;
  questions: { q: string; opts: string[]; ans: number }[];
}

const SCIENCE_EXAMS: ExamUnit[] = [
  {
    id: 'unit1',
    title: 'Unit 1 · Adaptation & Survival',
    grade: 'Grade 4 Science',
    questionsCount: 4,
    questions: [
      {
        q: 'Which planet appears reddish due to iron oxide in its rocks?',
        opts: ['Venus', 'Mars', 'Jupiter', 'Neptune'],
        ans: 1,
      },
      {
        q: 'Fennec fox has extra-large ears that help it ......',
        opts: ['Swim faster', 'Cool down its body', 'Store fat', 'Climb trees'],
        ans: 1,
      },
      {
        q: 'Green plants make their own food during the ...... process.',
        opts: ['Respiration', 'Photosynthesis', 'Evaporation', 'Condensation'],
        ans: 1,
      },
      {
        q: 'Which organ is the main control center of the nervous system?',
        opts: ['Spinal cord', 'Heart', 'Brain', 'Lung'],
        ans: 2,
      },
    ],
  },
  {
    id: 'unit2',
    title: 'Unit 2 · Matter & Energy',
    grade: 'Grade 5 Science',
    questionsCount: 3,
    questions: [
      {
        q: 'All of the following are considered matter, except ......',
        opts: ['Air', 'Light', 'Sand', 'Table salt'],
        ans: 1,
      },
      {
        q: 'What state of matter has both a definite shape and a definite volume?',
        opts: ['Solid', 'Liquid', 'Gas', 'Plasma'],
        ans: 0,
      },
      {
        q: 'Which of the following is a transparent material?',
        opts: ['Wood', 'Clear glass', 'Cardboard', 'Iron'],
        ans: 1,
      },
    ],
  },
  {
    id: 'concept12',
    title: 'Concept 1.2 · Senses & Light',
    grade: 'Grade 4 Science',
    questionsCount: 3,
    questions: [
      {
        q: 'Which surface reflects light rays regularly in one direction?',
        opts: ['Wood plank', 'Wool cloth', 'Plane mirror', 'Brick wall'],
        ans: 2,
      },
      {
        q: 'Dolphins locate food underwater using ......',
        opts: ['Echolocation', 'Heat vision', 'Magnetic sense', 'Smell'],
        ans: 0,
      },
      {
        q: 'Energy stored inside food and batteries is ...... energy.',
        opts: ['Kinetic', 'Sound', 'Chemical', 'Light'],
        ans: 2,
      },
    ],
  },
];

const MYSTERY_REWARDS = ['+100 pts', '×2 Bonus', '+50 pts', 'Shield', '+150 pts', 'Extra Turn'];

type TeacherView = 'chooser' | 'exam-list' | 'exam-settings' | 'game-types' | 'game-arena' | 'live-sessions' | 'merge' | 'reports';
type GameType = 'race' | 'millionaire' | 'survival' | 'double' | 'mystery';

export function PptBeakSim({ lang }: PptBeakSimProps) {
  const [role, setRole] = useState<'teacher' | 'student'>('teacher');
  const [themeEngine, setThemeEngine] = useState<'horizon' | 'classic'>('horizon');
  const [gradeLabel, setGradeLabel] = useState<'4' | '5' | 'Prep 1'>('4');

  // Authentic Teacher Dashboard state machine
  const [teacherView, setTeacherView] = useState<TeacherView>('chooser');
  const [examSearch, setExamSearch] = useState('');
  const [selectedExam, setSelectedExam] = useState<ExamUnit>(SCIENCE_EXAMS[0]);
  const [durationMins, setDurationMins] = useState<number>(20);
  const [showScoreToStudent, setShowScoreToStudent] = useState<boolean>(true);
  const [onlyMcqTf, setOnlyMcqTf] = useState<boolean>(true);
  const [generatedCode, setGeneratedCode] = useState<string>('B7K9Q2');
  const [codeGeneratedNotice, setCodeGeneratedNotice] = useState<boolean>(false);

  // Merge Exams
  const [mergeIds, setMergeIds] = useState<string[]>(['unit1', 'unit2']);
  const [mergeSuccess, setMergeSuccess] = useState<string | null>(null);

  // Live Tracking Popup
  const [popupToast, setPopupToast] = useState<string | null>(null);

  // Game Mode
  const [gameMode, setGameMode] = useState<GameType>('millionaire');
  const [showGameGuide, setShowGameGuide] = useState<boolean>(false);
  const [mAnswer, setMAnswer] = useState<number | null>(null);
  const [used5050, setUsed5050] = useState(false);
  const [usedPoll, setUsedPoll] = useState(false);
  const [usedSecondTry, setUsedSecondTry] = useState(false);
  const [raceScore, setRaceScore] = useState(68);
  const [raceAns, setRaceAns] = useState<number | null>(null);
  const [hearts, setHearts] = useState(3);
  const [survivalIdx, setSurvivalIdx] = useState(0);
  const [survivalMsg, setSurvivalMsg] = useState<string | null>(null);
  const [doubleMode, setDoubleMode] = useState<'risk' | 'safe' | null>(null);
  const [doubleScore, setDoubleScore] = useState(12);
  const [doubleDone, setDoubleDone] = useState<number | null>(null);
  const [openedBoxes, setOpenedBoxes] = useState<number[]>([]);

  // Student Portal
  const [studentName, setStudentName] = useState('Youssef Ahmed');
  const [examCodeInput, setExamCodeInput] = useState('B7K9Q2');
  const [studentStarted, setStudentStarted] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState<Record<number, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const filteredExams = SCIENCE_EXAMS.filter(
    (ex) =>
      ex.title.toLowerCase().includes(examSearch.toLowerCase()) ||
      ex.grade.toLowerCase().includes(examSearch.toLowerCase())
  );

  const correctTotal = selectedExam.questions.reduce(
    (acc, q, idx) => (studentAnswers[idx] === q.ans ? acc + 1 : acc),
    0
  );

  const generateNewCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    setGeneratedCode(code);
    setExamCodeInput(code);
    setCodeGeneratedNotice(true);
  };

  const launchStudentTest = () => {
    setExamCodeInput(generatedCode);
    setRole('student');
    setStudentStarted(true);
    setQIndex(0);
    setStudentAnswers({});
    setExamSubmitted(false);
  };

  return (
    <div
      dir="ltr"
      className={`w-full h-full flex flex-col overflow-hidden text-slate-100 font-display-en ${
        themeEngine === 'horizon'
          ? 'bg-gradient-to-br from-[#060b1a] via-[#0b1533] to-[#12102c]'
          : 'bg-[#0b0e14]'
      }`}
    >
      {/* Top Bar matching ppt-beak.png */}
      <div className="px-4 sm:px-6 py-2.5 border-b border-white/10 bg-[#0a101d]/95 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="px-2.5 py-1 rounded-md bg-white text-slate-950 font-black text-sm tracking-tight">
            BeAK
          </div>
          <button
            type="button"
            onClick={() =>
              setGradeLabel((g) => (g === '4' ? '5' : g === '5' ? 'Prep 1' : '4'))
            }
            className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 cursor-pointer"
          >
            Grade {gradeLabel}
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Theme Engine Switch */}
          <div className="hidden sm:flex items-center bg-white/6 rounded-lg p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setThemeEngine('horizon')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                themeEngine === 'horizon' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              Horizon Pro
            </button>
            <button
              type="button"
              onClick={() => setThemeEngine('classic')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                themeEngine === 'classic' ? 'bg-white text-slate-950' : 'text-slate-400'
              }`}
            >
              Classic Glass
            </button>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center bg-white/8 rounded-lg p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRole('teacher')}
              className={`px-3 py-1 rounded-md flex items-center gap-1.5 cursor-pointer ${
                role === 'teacher' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Teacher</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`px-3 py-1 rounded-md flex items-center gap-1.5 cursor-pointer ${
                role === 'student' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student</span>
            </button>
          </div>
        </div>
      </div>

      {/* Clear Guided Strip so newcomers understand immediately */}
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="px-4 py-2 bg-sky-500/10 border-b border-sky-400/20 text-[11px] sm:text-xs text-sky-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span>
          {lang === 'ar'
            ? role === 'teacher'
              ? 'أنت الآن في لوحة المدرس: اختار Exam Mode لعمل كود امتحان بوقت، أو Game Mode لتشغيل لعبة مسابقات حية — وبعدين بدّل لـ Student فوق وجرّب الكود!'
              : 'أنت الآن في بوابة الطالب: اكتب اسمك وكود الامتحان (مثلاً الكود اللي عملته كمدرس) وابدأ الحل!'
            : role === 'teacher'
              ? 'Teacher View: Pick Exam Mode (generate timed exam codes) or Game Mode (host 5 live games), then switch to Student to test!'
              : 'Student Portal: Enter your name and the 6-char Exam Code generated by your teacher.'}
        </span>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6">
        {role === 'student' ? (
          <div className="max-w-2xl mx-auto space-y-4">
            {!studentStarted ? (
              <div className="space-y-4">
                <div className="bg-white/[0.04] border border-white/12 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white">
                      PPT BeAK · Interactive Exam Portal
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Enter your exam code to begin or join a live classroom activity
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-sky-300 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/25">
                    Smart Exam Environment
                  </span>
                </div>

                <div className="bg-white/[0.04] border border-white/12 rounded-2xl p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="text-sm font-bold text-white">Enter Exam</div>
                    <input
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Full name"
                      className="w-full bg-[#070b14] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                    />
                    <input
                      value={examCodeInput}
                      onChange={(e) => setExamCodeInput(e.target.value.toUpperCase())}
                      placeholder="EXAM CODE"
                      className="w-full bg-[#070b14] border border-white/12 rounded-lg px-3.5 py-2.5 text-sm font-mono-num text-amber-300 outline-none focus:border-sky-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setStudentStarted(true);
                        setQIndex(0);
                        setStudentAnswers({});
                        setExamSubmitted(false);
                      }}
                      className="px-5 py-2.5 rounded-full bg-white hover:bg-slate-200 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      ▶ Start Exam ({selectedExam.title})
                    </button>
                  </div>

                  <div className="pt-4 border-t border-white/10 space-y-2.5">
                    <div className="text-sm font-bold text-white">Join Live Game</div>
                    <div className="flex gap-2">
                      <input
                        defaultValue="LIVE99"
                        placeholder="GAME CODE"
                        className="flex-1 bg-[#070b14] border border-white/12 rounded-lg px-3.5 py-2 text-sm font-mono-num text-emerald-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setRole('teacher');
                          setTeacherView('game-arena');
                        }}
                        className="px-5 py-2 rounded-full bg-white hover:bg-slate-200 text-slate-950 text-xs font-extrabold cursor-pointer"
                      >
                        Join
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : examSubmitted ? (
              <div className="bg-white/[0.05] border border-emerald-400/30 rounded-2xl p-6 text-center space-y-4">
                <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
                <div className="text-xl font-extrabold text-white">
                  Exam Submitted · {studentName}
                </div>
                {showScoreToStudent ? (
                  <div className="font-mono-num text-3xl font-black text-emerald-400">
                    {correctTotal} / {selectedExam.questions.length}
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">
                    Teacher disabled instant score display — result sent to Teacher Reports!
                  </div>
                )}
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStudentStarted(false)}
                    className="px-4 py-2 rounded-lg bg-white text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    Back to Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('teacher');
                      setTeacherView('reports');
                    }}
                    className="px-4 py-2 rounded-lg bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                  >
                    See Score in Teacher Reports →
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white/[0.04] border border-white/12 rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono-num text-amber-300 font-bold">
                    {examCodeInput} · {durationMins}:00 left · Q{qIndex + 1}/{selectedExam.questions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStudentStarted(false)}
                    className="text-sky-400 font-bold cursor-pointer"
                  >
                    ← Exit
                  </button>
                </div>

                <div className="text-base sm:text-lg font-extrabold text-white">
                  {selectedExam.questions[qIndex].q}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedExam.questions[qIndex].opts.map((opt, idx) => {
                    const selected = studentAnswers[qIndex] === idx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setStudentAnswers((prev) => ({ ...prev, [qIndex]: idx }))
                        }
                        className={`p-3 rounded-xl border text-start text-sm font-bold cursor-pointer ${
                          selected
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}) {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    disabled={qIndex === 0}
                    onClick={() => setQIndex((i) => Math.max(0, i - 1))}
                    className="px-4 py-2 rounded-lg bg-white/8 text-xs font-bold disabled:opacity-30 cursor-pointer"
                  >
                    Previous
                  </button>
                  {qIndex < selectedExam.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setQIndex((i) => i + 1)}
                      className="px-5 py-2 rounded-lg bg-sky-500 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Next →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setExamSubmitted(true)}
                      className="px-5 py-2 rounded-lg bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Submit Exam ✓
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* AUTHENTIC TEACHER DASHBOARD */
          <div className="max-w-5xl mx-auto space-y-5">
            {/* Teacher Welcome Strip matching ver11_code_solve_d25bea5d.html */}
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-extrabold text-white">
                  Teacher Dashboard
                </span>
                <span className="text-xs text-slate-300">
                  Welcome, <strong className="text-white">Mr. Sobhy Adel</strong>!
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 font-mono-num text-[11px] font-bold">
                  Grade {gradeLabel}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/6 text-slate-300 font-mono-num text-[11px]">
                  1/2 Devices
                </span>
              </div>

              <button
                type="button"
                onClick={() => setTeacherView('live-sessions')}
                className="px-3 py-1.5 rounded-lg border border-emerald-400/45 bg-emerald-500/10 text-emerald-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>Live Sessions</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 text-[10px] font-black">
                  ● LIVE
                </span>
              </button>
            </div>

            {/* 1. MODE CHOOSER (Exact 2 big cards: Exam Mode & Game Mode) */}
            {teacherView === 'chooser' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setTeacherView('exam-list')}
                  className="group p-6 rounded-2xl bg-white/[0.04] hover:bg-sky-500/10 border border-white/12 hover:border-sky-400/60 text-start transition-all cursor-pointer space-y-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                    <PenTool className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-extrabold text-white">Exam Mode</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {lang === 'ar'
                      ? 'اختار امتحان، ظبط وقته بالبكرة الدوارة، طلّع كود دخول للطلبة، وتابع حلهم لحظة بلحظة.'
                      : 'Pick an exam, set timer with the rotary knob, generate student access codes & track progress live.'}
                  </p>
                  <div className="text-xs font-bold text-sky-400 pt-1">
                    Open Exam Mode →
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTeacherView('game-types')}
                  className="group p-6 rounded-2xl bg-white/[0.04] hover:bg-amber-500/10 border border-white/12 hover:border-amber-400/60 text-start transition-all cursor-pointer space-y-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Gamepad2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-extrabold text-white">Game Mode</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {lang === 'ar'
                      ? 'شغّل 5 ألعاب مسابقات تفاعلية مع الطلبة في الحصة (المليونير، سباق الأسئلة، صندوق الحظ، دبل ×2، البقاء).'
                      : 'Host 5 live classroom quiz shows: Millionaire, Quiz Race, Survival, Double or Nothing & Mystery Box.'}
                  </p>
                  <div className="text-xs font-bold text-amber-400 pt-1">
                    Open Game Mode →
                  </div>
                </button>
              </div>
            )}

            {/* 2. EXAM LIST */}
            {teacherView === 'exam-list' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTeacherView('chooser')}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTeacherView('live-sessions')}
                      className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5 text-emerald-400" /> Live
                    </button>
                    <button
                      type="button"
                      onClick={() => setTeacherView('merge')}
                      className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-sky-400" /> Merge
                    </button>
                    <button
                      type="button"
                      onClick={() => setTeacherView('exam-settings')}
                      className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5 text-amber-400" /> Codes ({generatedCode})
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-base font-extrabold text-white">Choose an exam</h4>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={examSearch}
                      onChange={(e) => setExamSearch(e.target.value)}
                      placeholder="Search exams..."
                      className="w-full bg-[#070b14] border border-white/12 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {filteredExams.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setSelectedExam(ex);
                        setCodeGeneratedNotice(false);
                        setTeacherView('exam-settings');
                      }}
                      className="p-4 rounded-xl bg-white/[0.04] hover:bg-sky-500/12 border border-white/12 hover:border-sky-400 text-start transition-colors cursor-pointer space-y-2"
                    >
                      <div className="text-[11px] font-mono-num text-sky-400 font-bold">
                        {ex.grade} · {ex.questionsCount} Qs
                      </div>
                      <div className="text-sm font-extrabold text-white">{ex.title}</div>
                      <div className="text-[11px] text-slate-400">Click to configure &amp; generate code →</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. EXAM SETTINGS & ROTARY KNOB */}
            {teacherView === 'exam-settings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTeacherView('exam-list')}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Change exam
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTeacherView('reports')}
                      className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5 text-amber-400" /> Top Ranking &amp; Reports
                    </button>
                  </div>
                </div>

                <div className="bg-white/[0.04] border border-white/12 rounded-2xl p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <div className="text-xs text-sky-400 font-bold">SELECTED EXAM</div>
                      <div className="text-lg font-extrabold text-white">{selectedExam.title}</div>
                    </div>
                    <span className="font-mono-num text-xs px-2.5 py-1 rounded bg-white/8 text-slate-300">
                      {selectedExam.questions.length} English Science Qs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                    {/* Interactive Rotary LED Duration Dial */}
                    <div className="bg-[#070b14] border border-white/10 rounded-xl p-4 flex items-center gap-4">
                      <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#fbbf24"
                            strokeWidth="8"
                            strokeDasharray={251}
                            strokeDashoffset={251 - (durationMins / 30) * 251}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-mono-num text-sm font-black text-white">{durationMins}m</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-white">Exam Duration Knob</div>
                        <div className="flex flex-wrap gap-1.5">
                          {[5, 10, 15, 20, 25, 30].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setDurationMins(m)}
                              className={`px-2 py-1 rounded text-xs font-mono-num font-bold cursor-pointer ${
                                durationMins === m ? 'bg-amber-400 text-slate-950' : 'bg-white/8 text-slate-300'
                              }`}
                            >
                              {m}m
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Settings Checkboxes */}
                    <div className="space-y-3 text-xs">
                      <label className="flex items-center gap-2.5 cursor-pointer bg-[#070b14] p-3 rounded-xl border border-white/10">
                        <input
                          type="checkbox"
                          checked={showScoreToStudent}
                          onChange={(e) => setShowScoreToStudent(e.target.checked)}
                          className="accent-sky-400"
                        />
                        <Eye className="w-4 h-4 text-sky-400 shrink-0" />
                        <span>Display score to student after submission</span>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer bg-[#070b14] p-3 rounded-xl border border-white/10">
                        <input
                          type="checkbox"
                          checked={onlyMcqTf}
                          onChange={(e) => setOnlyMcqTf(e.target.checked)}
                          className="accent-emerald-400"
                        />
                        <span>Only MCQ &amp; True/False questions</span>
                      </label>
                    </div>
                  </div>

                  {/* Generate Exam Code + Try as Student */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={generateNewCode}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Generate Exam Code</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="px-4 py-2 rounded-xl bg-amber-400/15 border border-amber-400/40 font-mono-num text-sm font-black text-amber-300">
                        CODE: {generatedCode}
                      </div>
                      <button
                        type="button"
                        onClick={launchStudentTest}
                        className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {lang === 'ar' ? 'جرّب الامتحان كطالب بالكود ده ←' : 'Test This Code as Student →'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {codeGeneratedNotice && (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
                      New 6-char access code <strong>{generatedCode}</strong> ready for {durationMins} min exam! Click &quot;Test This Code as Student&quot; to experience the student view.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. GAME TYPE CHOOSER */}
            {teacherView === 'game-types' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTeacherView('chooser')}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGameGuide((v) => !v)}
                    className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> عرض الشرح
                  </button>
                </div>

                {showGameGuide && (
                  <div
                    dir="rtl"
                    className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-100 leading-relaxed"
                  >
                    فكرة ألعاب PPT BeAK: المدرس بيختار أي لعبة من الـ 5 ألعاب دول ويشغلها على الشاشة قدام الفصل أو أونلاين بكود سريع، والأسئلة بتتسحب أوتوماتيك من منهج Science الإنجليزي!
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        id: 'millionaire',
                        title: 'Who Wants to Be a Millionaire?',
                        desc: '15 questions · 3 lifelines (50:50, Audience, 2nd Try) · Safe havens.',
                        badge: '$1,000,000',
                        color: '#fbbf24',
                      },
                      {
                        id: 'race',
                        title: 'Quiz Race',
                        desc: 'Fast-paced quiz. Everyone answers simultaneously on their phones.',
                        badge: 'Speed Mode',
                        color: '#38bdf8',
                      },
                      {
                        id: 'survival',
                        title: 'Survival — البقاء للأقوى',
                        desc: 'Wrong answer loses a heart. Last student standing wins!',
                        badge: '3 Hearts',
                        color: '#f87171',
                      },
                      {
                        id: 'double',
                        title: 'Double or Nothing',
                        desc: 'Risk ×2 (+6 / -3) or Safe ×1 (+3 / 0) before seeing the question.',
                        badge: '×2 Multiplier',
                        color: '#818cf8',
                      },
                      {
                        id: 'mystery',
                        title: 'Mystery Box',
                        desc: 'Turn-based mystery boxes! Open a surprise reward & answer to score.',
                        badge: 'Surprise Gift',
                        color: '#34d399',
                      },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setGameMode(g.id);
                        setTeacherView('game-arena');
                      }}
                      className="p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 text-start transition-all cursor-pointer flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <Gamepad2 className="w-5 h-5" style={{ color: g.color }} />
                        <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded bg-white/8" style={{ color: g.color }}>
                          {g.badge}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm font-extrabold text-white">{g.title}</div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{g.desc}</p>
                      </div>
                      <div className="text-xs font-bold" style={{ color: g.color }}>
                        Launch Game →
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 5. PLAYABLE LIVE GAME ARENA */}
            {teacherView === 'game-arena' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTeacherView('game-types')}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> All 5 Games
                  </button>
                  <span className="font-mono-num text-xs text-emerald-300 px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-400/30">
                    GAME CODE: LIVE99 · {selectedExam.title}
                  </span>
                </div>

                {gameMode === 'millionaire' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2 bg-white/5 border border-amber-400/25 rounded-2xl p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-300">
                          MILLIONAIRE LIVE · Q10 ($32,000 Safe Haven)
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setUsed5050(true)}
                            disabled={used5050}
                            className="px-2.5 py-1 rounded bg-indigo-500/25 border border-indigo-400/40 text-xs font-bold text-indigo-200 disabled:opacity-40 cursor-pointer"
                          >
                            50:50
                          </button>
                          <button
                            type="button"
                            onClick={() => setUsedPoll(true)}
                            disabled={usedPoll}
                            className="px-2.5 py-1 rounded bg-indigo-500/25 border border-indigo-400/40 text-xs font-bold text-indigo-200 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                          >
                            <Users className="w-3 h-3" /> Audience
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setUsedSecondTry(true);
                              setMAnswer(null);
                            }}
                            disabled={usedSecondTry}
                            className="px-2.5 py-1 rounded bg-emerald-500/25 border border-emerald-400/40 text-xs font-bold text-emerald-200 disabled:opacity-40 cursor-pointer"
                          >
                            2nd Try
                          </button>
                        </div>
                      </div>

                      <div className="text-base sm:text-lg font-extrabold text-white">
                        Which organelle produces ATP energy inside the living cell?
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {['Ribosome', 'Mitochondria', 'Vacuole', 'Golgi Body'].map((opt, idx) => {
                          const eliminated = used5050 && (idx === 0 || idx === 2);
                          const picked = mAnswer === idx;
                          const isCorrect = idx === 1;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={eliminated}
                              onClick={() => setMAnswer(idx)}
                              className={`p-3 rounded-xl border text-start text-sm font-bold flex items-center justify-between cursor-pointer disabled:opacity-20 ${
                                picked
                                  ? isCorrect
                                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                                    : 'bg-rose-500/25 border-rose-400 text-rose-300'
                                  : 'bg-white/6 border-white/12 text-white hover:border-amber-400/50'
                              }`}
                            >
                              <span>
                                {String.fromCharCode(65 + idx)}) {opt}
                              </span>
                              {usedPoll && !eliminated && (
                                <span className="font-mono-num text-xs text-amber-300">
                                  {idx === 1 ? '76%' : idx === 3 ? '14%' : '5%'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
                      <div className="text-xs font-bold text-amber-300 mb-2 flex items-center gap-1.5">
                        <Award className="w-4 h-4" /> PRIZE LADDER
                      </div>
                      {['$1,000,000', '$500,000', '$250,000', '$64,000', '$32,000 ★', '$16,000', '$1,000 ★'].map(
                        (rung, idx) => (
                          <div
                            key={rung}
                            className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold ${
                              idx === 4 ? 'bg-amber-400 text-slate-950' : 'bg-white/5 text-slate-300'
                            }`}
                          >
                            {rung}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {gameMode === 'race' && (
                  <div className="bg-white/5 border border-sky-400/25 rounded-2xl p-5 space-y-4">
                    <div className="text-base font-extrabold text-white">
                      Which gas makes up 78% of Earth&apos;s atmosphere?
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Argon'].map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setRaceAns(idx);
                            if (idx === 1) setRaceScore(98);
                          }}
                          className={`p-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                            raceAns === idx
                              ? idx === 1
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                                : 'bg-rose-500/25 border-rose-400 text-rose-300'
                              : 'bg-white/6 border-white/10 text-white'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-2 pt-2">
                      {[
                        { name: 'Sara Mohamed', pct: raceScore, color: '#38bdf8' },
                        { name: 'Omar Tarek', pct: 84, color: '#a78bfa' },
                        { name: 'Mariam Khaled', pct: 72, color: '#10b981' },
                      ].map((r) => (
                        <div key={r.name} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{r.name}</span>
                            <span className="font-mono-num">{r.pct}%</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${r.pct}%`, backgroundColor: r.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {gameMode === 'survival' && (
                  <div className="bg-white/5 border border-rose-400/25 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-300">SURVIVAL MODE</span>
                      <div className="flex items-center gap-1">
                        {[0, 1, 2].map((h) => (
                          <Heart key={h} className={`w-4 h-4 ${h < hearts ? 'text-rose-400 fill-rose-400' : 'text-slate-600'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="text-base font-extrabold text-white">
                      {selectedExam.questions[survivalIdx % selectedExam.questions.length].q}
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {selectedExam.questions[survivalIdx % selectedExam.questions.length].opts.map((o, idx) => (
                        <button
                          key={o}
                          type="button"
                          onClick={() => {
                            const ok = idx === selectedExam.questions[survivalIdx % selectedExam.questions.length].ans;
                            if (ok) {
                              setSurvivalMsg('Survived! Advancing to next streak question.');
                              setSurvivalIdx((v) => v + 1);
                            } else {
                              setHearts((h) => Math.max(0, h - 1));
                              setSurvivalMsg('Wrong answer — lost 1 heart!');
                            }
                          }}
                          className="p-3 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-start text-xs font-bold cursor-pointer"
                        >
                          {String.fromCharCode(65 + idx)}) {o}
                        </button>
                      ))}
                    </div>
                    {survivalMsg && <div className="text-xs font-bold text-amber-300">{survivalMsg}</div>}
                  </div>
                )}

                {gameMode === 'double' && (
                  <div className="bg-white/5 border border-indigo-400/25 rounded-2xl p-5 space-y-4 text-center">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-300">DOUBLE OR NOTHING</span>
                      <span className="font-mono-num text-sm font-black text-amber-300">Score: {doubleScore} pts</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                      <button
                        type="button"
                        onClick={() => {
                          setDoubleMode('risk');
                          setDoubleDone(null);
                        }}
                        className={`p-4 rounded-xl border cursor-pointer ${
                          doubleMode === 'risk' ? 'bg-rose-500/20 border-rose-400 text-white' : 'bg-white/6 border-white/12 text-slate-200'
                        }`}
                      >
                        <div className="font-black text-xl text-rose-400">RISK ×2</div>
                        <div className="text-xs text-slate-300 mt-1">+6 Correct / -3 Wrong</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDoubleMode('safe');
                          setDoubleDone(null);
                        }}
                        className={`p-4 rounded-xl border cursor-pointer ${
                          doubleMode === 'safe' ? 'bg-emerald-500/20 border-emerald-400 text-white' : 'bg-white/6 border-white/12 text-slate-200'
                        }`}
                      >
                        <div className="font-black text-xl text-emerald-400">SAFE ×1</div>
                        <div className="text-xs text-slate-300 mt-1">+3 Correct / 0 Wrong</div>
                      </button>
                    </div>
                    {doubleMode && (
                      <div className="pt-3 border-t border-white/10 space-y-2 max-w-lg mx-auto">
                        <div className="text-sm font-bold text-white">
                          What state of matter has both definite shape and definite volume?
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {['Solid', 'Liquid', 'Gas'].map((opt, idx) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                if (doubleDone !== null) return;
                                setDoubleDone(idx);
                                if (idx === 0) setDoubleScore((s) => s + (doubleMode === 'risk' ? 6 : 3));
                                else if (doubleMode === 'risk') setDoubleScore((s) => Math.max(0, s - 3));
                              }}
                              className={`py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                                doubleDone === idx
                                  ? idx === 0
                                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                                    : 'bg-rose-500/25 border-rose-400 text-rose-300'
                                  : 'bg-white/6 border-white/10 text-white'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {gameMode === 'mystery' && (
                  <div className="bg-white/5 border border-emerald-400/25 rounded-2xl p-5 space-y-4">
                    <div className="text-sm font-bold text-white">
                      Mystery Box: Click any box to reveal points or team bonuses!
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                      {MYSTERY_REWARDS.map((reward, i) => {
                        const open = openedBoxes.includes(i);
                        return (
                          <button
                            key={reward}
                            type="button"
                            onClick={() => setOpenedBoxes((prev) => (prev.includes(i) ? prev : [...prev, i]))}
                            className={`aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                              open ? 'bg-amber-400/20 border-amber-400 text-amber-300' : 'bg-[#0e1526] border-white/15 hover:border-amber-400 text-white'
                            }`}
                          >
                            {open ? (
                              <>
                                <Sparkles className="w-5 h-5" />
                                <span className="font-mono-num text-xs font-extrabold">{reward}</span>
                              </>
                            ) : (
                              <HelpCircle className="w-8 h-8 text-amber-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. LIVE SESSIONS / MERGE / REPORTS */}
            {teacherView === 'merge' && (
              <div className="bg-white/[0.04] border border-white/12 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setTeacherView('exam-list')}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setMergeSuccess(`Merged Exam created (${mergeIds.length} units) · Code: M9X2Q4`)}
                    className="px-4 py-2 rounded-lg bg-sky-500 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    Create Merged Exam
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SCIENCE_EXAMS.map((ex) => {
                    const checked = mergeIds.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() =>
                          setMergeIds((p) => (p.includes(ex.id) ? p.filter((x) => x !== ex.id) : [...p, ex.id]))
                        }
                        className={`p-3 rounded-xl border text-start text-xs font-bold flex items-center justify-between cursor-pointer ${
                          checked ? 'bg-sky-500/15 border-sky-400 text-white' : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        <span>{ex.title}</span>
                        <CheckCircle2 className={`w-4 h-4 ${checked ? 'text-sky-400' : 'text-slate-600'}`} />
                      </button>
                    );
                  })}
                </div>
                {mergeSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                    {mergeSuccess}
                  </div>
                )}
              </div>
            )}

            {(teacherView === 'live-sessions' || teacherView === 'reports') && (
              <div className="bg-white/[0.04] border border-white/12 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTeacherView('chooser')}
                    className="px-3 py-1.5 rounded-lg bg-white/8 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
                  </button>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPopupToast('Live popup message delivered to all connected students!');
                        window.setTimeout(() => setPopupToast(null), 3000);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Send Live Popup
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPopupToast('PDF Score Report & Certificates exported!');
                        window.setTimeout(() => setPopupToast(null), 3000);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF Report
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    { rank: '#1', name: 'Sara Mohamed', score: '980 pts', status: '10/10 Finished' },
                    { rank: '#2', name: 'Omar Tarek', score: '910 pts', status: '9/10 Active' },
                    {
                      rank: '#3',
                      name: studentName,
                      score: examSubmitted ? `${correctTotal}/${selectedExam.questions.length} Submitted` : '860 pts',
                      status: examSubmitted ? 'Completed' : '8/10 Active',
                    },
                  ].map((st) => (
                    <div key={st.name} className="flex items-center justify-between bg-white/6 rounded-xl px-4 py-2.5 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num font-black text-amber-300">{st.rank}</span>
                        <span className="font-bold text-white text-sm">{st.name}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono-num">
                        <span className="text-slate-400">{st.status}</span>
                        <span className="text-emerald-400 font-bold">{st.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {popupToast && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                    {popupToast}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Authentic PPT Footer matching ver11_code_solve_d25bea5d.html + LAB WhatsApp */}
      <div className="px-4 py-2 border-t border-white/10 bg-[#070b14] text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>Made by PPT · App Dev: Sobhy Adel</span>
        <div className="flex items-center gap-3">
          <a
            href="https://wa.me/201021322693"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:underline font-bold"
          >
            WhatsApp: 01021322693
          </a>
          <a
            href="https://facebook.com/pptco"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 hover:underline font-bold"
          >
            facebook.com/pptco
          </a>
        </div>
      </div>
    </div>
  );
}
