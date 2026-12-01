export type ProductId = 'exam-generator' | 'ppt-lab' | 'ppt-beak';
export type ViewFocus = 'overview' | ProductId;
export type UiLang = 'ar' | 'en';

export interface BilingualText {
  ar: string;
  en: string;
}

export type FeatureAnimKey =
  | 'shuffle-models'
  | 'export-formats'
  | 'sources-picker'
  | 'watermark-brand'
  | 'lab-simulations'
  | 'lab-curriculum'
  | 'lab-offline'
  | 'beak-games'
  | 'beak-knob'
  | 'beak-tracking';

export interface ProductFeatureItem {
  id: string;
  animKey: FeatureAnimKey;
  title: BilingualText;
  summary: BilingualText;
}

export interface ProductSpec {
  id: ProductId;
  indexLabel: string;
  accentHex: string;
  screenshotUrl: string;
  title: string;
  audience: BilingualText;
  tagline: BilingualText;
  features: ProductFeatureItem[];
}

export const PRODUCTS: ProductSpec[] = [
  {
    id: 'exam-generator',
    indexLabel: '01',
    accentHex: '#38bdf8',
    screenshotUrl: '/screenshots/exam-generator.png',
    title: 'PPT Exam Generator',
    audience: {
      ar: 'العلوم باللغات · Grades 4 – 10',
      en: 'Science · Grades 4 – 10',
    },
    tagline: {
      ar: 'جهّز امتحانك بـ ٤ نماذج مخلوطة واطبع فوراً PDF و Word و PowerPoint',
      en: 'Build 4 shuffled English Science models & export PDF, DOCX, PPTX in seconds',
    },
    features: [
      {
        id: 'shuffle',
        animKey: 'shuffle-models',
        title: {
          ar: 'خلط حتى ٤ نماذج (A – D)',
          en: '1–4 Shuffled Models (A–D)',
        },
        summary: {
          ar: 'بيبدّل ترتيب الأسئلة والاختيارات تلقائي ويطلّع نموذج إجابة مستقل لكل ورقة عشان يمنع الغش تماماً.',
          en: 'Shuffles question and option order across 4 models with matched answer keys.',
        },
      },
      {
        id: 'sources',
        animKey: 'sources-picker',
        title: {
          ar: 'اختيار الكتب والوحدات والدروس',
          en: 'Sources, Units & Lesson Picker',
        },
        summary: {
          ar: 'حدد الكتاب والوحدات والدروس وحدد عدد أسئلة Choose و True/False و Scientific Term بدقة.',
          en: 'Pick curriculum books, units, and exact question counts per question type.',
        },
      },
      {
        id: 'exports',
        animKey: 'export-formats',
        title: {
          ar: 'تصدير PDF و DOCX و PPTX',
          en: 'Instant PDF, DOCX & PPTX Export',
        },
        summary: {
          ar: 'اطبع ورق A4 متنسق جاهز، أو عدّل في ملف Word، أو اعرض الأسئلة كشرائح PowerPoint جوا الحصة.',
          en: 'Export print-ready A4 PDFs, editable Word sheets, or chapter slide decks.',
        },
      },
      {
        id: 'branding',
        animKey: 'watermark-brand',
        title: {
          ar: 'هوية المدرس والعلامة المائية',
          en: 'Custom Branding & Watermarks',
        },
        summary: {
          ar: 'حط اسمك ولوجو السنتر وعلامة مائية شفافة تحمي ورقك وشغلك.',
          en: 'Add teacher name, school logo, and opacity-controlled watermarks.',
        },
      },
    ],
  },
  {
    id: 'ppt-lab',
    indexLabel: '02',
    accentHex: '#10b981',
    screenshotUrl: '/screenshots/ppt-lab.png',
    title: 'PPT LAB',
    audience: {
      ar: 'تجارب علوم تفاعلية · Grades 4 – 6',
      en: 'Interactive Science Labs · Grades 4 – 6',
    },
    tagline: {
      ar: 'تجارب عملية تفاعلية تخلي الطلبة تفهم العلوم بالتجربة قدام عينيها',
      en: 'Visual interactive HTML simulations built for classroom & offline playback',
    },
    features: [
      {
        id: 'sims',
        animKey: 'lab-simulations',
        title: {
          ar: 'محاكاة عملية تفاعلية لكل تجربة',
          en: 'Live Interactive Simulations',
        },
        summary: {
          ar: 'الطالب بيحرّك الشمس ويقيس طول الظل أو يقيس حرارة التربة بالترمومتر بإيده جوا الحصة.',
          en: 'Students manipulate variables directly and observe live measurements.',
        },
      },
      {
        id: 'curriculum',
        animKey: 'lab-curriculum',
        title: {
          ar: 'متقسم حسب المنهج والترمين',
          en: 'Structured by Grade & Term',
        },
        summary: {
          ar: 'تنظيم واضح للصف الرابع والخامس والسادس (Term 1 & Term 2) مع تجارب مفتوحة للعرض السريع.',
          en: 'Clean chapters and timed activities across Term 1 & Term 2 with instant free demos.',
        },
      },
      {
        id: 'offline',
        animKey: 'lab-offline',
        title: {
          ar: 'تشغيل أوفلاين من غير إنترنت',
          en: '100% Offline Passcode Vault',
        },
        summary: {
          ar: 'شغّل المعمل في أي قاعة أو سنتر بدون نت تماماً عبر حزم محمية بكود خاص بيك.',
          en: 'Run simulations anywhere offline inside passcode-locked portable bundles.',
        },
      },
    ],
  },
  {
    id: 'ppt-beak',
    indexLabel: '03',
    accentHex: '#fbbf24',
    screenshotUrl: '/screenshots/ppt-beak.png',
    title: 'PPT BeAK',
    audience: {
      ar: 'امتحانات وألعاب لايف · Grades 4 – 10',
      en: 'Live Exams & Games · Grades 4 – 10',
    },
    tagline: {
      ar: 'امتحانات أونلاين بكود دخول سريع و٥ ألعاب مسابقات لايف للفصل',
      en: '6-char code online exams & 5 live classroom quiz shows',
    },
    features: [
      {
        id: 'games',
        animKey: 'beak-games',
        title: {
          ar: '٥ ألعاب مسابقات تشعل الحصة',
          en: '5 Live Classroom Game Shows',
        },
        summary: {
          ar: 'من سيربح المليون، سباق الأسئلة، صندوق الحظ، اضرب في ٢، والبقاء للأقوى — كلها لايف مع الطلبة.',
          en: 'Millionaire, Quiz Race, Mystery Box, Double ×2, and Survival live with students.',
        },
      },
      {
        id: 'knob',
        animKey: 'beak-knob',
        title: {
          ar: 'بكرة الوقت وواجهتين للعرض',
          en: 'LED Rotary Timer & Dual UI',
        },
        summary: {
          ar: 'مؤقت مرن من ٥ لـ ٣٠ دقيقة مع تحكم كامل في شكل المنصة بين Classic Glass و Horizon Pro.',
          en: '5–30 min rotary LED knob paired with Classic Glass & Horizon Pro engines.',
        },
      },
      {
        id: 'tracking',
        animKey: 'beak-tracking',
        title: {
          ar: 'متابعة حية وتقارير PDF ومنصة أوائل',
          en: 'Live Tracking, Podium & PDF Reports',
        },
        summary: {
          ar: 'شوف كل طالب بيحل إيه لحظة بلحظة، ابعتله تنبيه مباشر، واطبع شهادة وتقرير درجات PDF.',
          en: 'Monitor student progress live, send popups, crown Top 3 podium & export PDFs.',
        },
      },
    ],
  },
];

export const UI_COPY = {
  ar: {
    brand: 'PPT',
    navAll: 'المعرض كله',
    ctaLive: 'جرّب المحاكاة',
    heroEyebrow: 'منظومة برامج PPT للمدرسين',
    heroTitle: 'برامج معمولة مخصوص تخلّي شغلك أسهل وحصتك أمتع',
    heroHint: 'اسكرول لتحت أو اضغط على أي تابلت للتنقل بينهم',
    btnFeatures: 'المميزات التفاعلية',
    btnSim: 'جرّب المحاكاة',
    btnRealImg: 'الصورة الحقيقية',
    scrollNext: 'اسكرول أو اضغط للتنقل',
    closeModal: 'إغلاق',
    webglFallback: 'العرض ثلاثي الأبعاد غير مدعوم هنا، تقدر تتصفح المميزات والمحاكاة من القائمة فوق.',
  },
  en: {
    brand: 'PPT',
    navAll: 'Overview',
    ctaLive: 'Try Simulator',
    heroEyebrow: 'PPT Teacher Software Suite',
    heroTitle: 'Software Built to Empower Teachers & Energize Classrooms',
    heroHint: 'Scroll down or click any vertical tablet to glide full-screen',
    btnFeatures: 'Interactive Features',
    btnSim: 'Try Simulation',
    btnRealImg: 'Real Screenshot',
    scrollNext: 'Scroll or click to glide',
    closeModal: 'Close',
    webglFallback: 'WebGL is unavailable here. Use the top navigation to explore all products.',
  },
} as const;
