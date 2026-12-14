import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Search,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS, ExcelQuestion, QuestionCategory } from '../types/excel';
import { CORRECTION_QUESTIONS } from '../data/questionsIndex';

interface DirectoryViewProps {
  questions: ExcelQuestion[];
  masteredIds: string[];
  onOpenQuestion: (id: string) => void;
}

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  questions,
  masteredIds,
  onOpenQuestion,
}) => {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<QuestionCategory | 'all'>('all');

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (catFilter !== 'all' && q.category !== catFilter) return false;
      if (!query.trim()) return true;
      const needle = query.trim().toLowerCase();
      return (
        q.numberLabel.toLowerCase().includes(needle) ||
        q.title.toLowerCase().includes(needle) ||
        q.questionText.toLowerCase().includes(needle) ||
        q.id.toLowerCase().includes(needle)
      );
    });
  }, [questions, query, catFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">فهرس أسئلة الملف الكامل (صفحة 27 – 44)</h1>
          <p className="text-sm text-slate-600 mt-1">
            يغطي جميع الأسئلة الموجودة في صفحات الـ PDF المرفق (من سؤال 1 إلى 81، ومن 99 إلى 147؛ حيث أن صفحتي 36–37 غير موجودتين بالمسح الضوئي).
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم السؤال أو كلمة (مثال: IF أو 129)..."
            className="w-full pr-9 pl-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#107C41]"
          />
        </div>
      </div>

      {/* Category Filter Segmented Controls */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            catFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          الكل ({questions.length})
        </button>
        {(Object.keys(CATEGORY_LABELS) as QuestionCategory[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              catFilter === cat ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Questions Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          لا توجد أسئلة مطابقة لبحثك. جرّب مسح نص البحث أو تغيير التصنيف.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((q) => {
            const mastered = masteredIds.includes(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onOpenQuestion(q.id)}
                className="bg-white border border-slate-200 rounded-xl p-4 text-right hover:border-[#107C41] transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-bold text-[#107C41]">{q.numberLabel}</span>
                    <span>
                      ص {q.page}
                      {q.pdfCorrection ? ' · تصحيح ملحوظة' : ''}
                      {mastered ? ' · تم الفهم' : ''}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{q.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{q.simpleSummary}</p>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-[#107C41] pt-2 border-t border-slate-100">
                  <span>محاكاة خطوة بخطوة ({q.steps.length})</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CorrectionsView: React.FC<{ onOpenQuestion: (id: string) => void }> = ({
  onOpenQuestion,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">مراجعة وتصحيح الأخطاء الموجودة في الورقة</h1>
        <p className="text-sm text-slate-600 mt-1">
          تمت مراجعة جميع العلامات المكتوبة بخط اليد في الملف المرفق والتحقق منها عملياً على قواعد Microsoft Excel 2010. هذه الأسئلة تحتاج منك انتباهاً خاصاً قبل الامتحان.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {CORRECTION_QUESTIONS.map((q) => (
          <div
            key={q.id}
            className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-bold text-amber-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{q.numberLabel}</span>
                </span>
                <span>صفحة {q.page}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{q.title}</h3>

              <div className="space-y-2 text-xs leading-relaxed">
                <div className="p-2.5 rounded-lg bg-red-50/70 border border-red-200 text-red-900">
                  <span className="font-bold">الخطأ في الورقة: </span>
                  {q.pdfCorrection!.handwrittenClaim}
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-950">
                  <span className="font-bold">الصواب المؤكد: </span>
                  {q.pdfCorrection!.verifiedTruth}
                </div>
                <p className="text-slate-700">{q.pdfCorrection!.reason}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuestion(q.id)}
              className="self-start px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#107C41] text-white hover:bg-[#0c6233] cursor-pointer flex items-center gap-1.5"
            >
              <span>شاهد المحاكاة الصحيحة</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReferenceSheetView: React.FC<{ onOpenQuestion: (id: string) => void }> = ({
  onOpenQuestion,
}) => {
  const shortcuts = [
    { key: 'Ctrl + N', desc: 'إنشاء مصنف جديد فارغ', qId: '73' },
    { key: 'Ctrl + W', desc: 'إغلاق المصنف الحالي فقط (يبقى البرنامج مفتوحاً)', qId: '15' },
    { key: 'Alt + F4', desc: 'إغلاق نافذة برنامج إكسيل بالكامل', qId: '139' },
    { key: 'Ctrl + Z', desc: 'التراجع عن آخر خطوة (Undo)', qId: '25' },
    { key: 'Ctrl + ;', desc: 'إدخال التاريخ الحالي ثابتاً', qId: '11' },
    { key: 'Ctrl + : (Shift+;)', desc: 'إدخال الوقت الحالي ثابتاً', qId: '12' },
    { key: 'Alt + =', desc: 'إدراج الجمع التلقائي SUM تلقائياً', qId: '16-19' },
    { key: 'Ctrl + Space Bar', desc: 'تظليل العمود بأكمله', qId: '146' },
    { key: 'Shift + Click', desc: 'تحديد نطاق خلايا أو صفوف متجاورة', qId: '121' },
    { key: 'Ctrl + Click', desc: 'تحديد خلايا أو صفوف غير متجاورة', qId: '33' },
    { key: 'Tab', desc: 'الانتقال خلية واحدة أفقياً (مثل B15 ← C15)', qId: '27' },
    { key: 'Enter', desc: 'تأكيد الإدخال والانتقال لأسفل', qId: '118' },
  ];

  const formulas = [
    { fn: '=SUM(A5:D16)', desc: 'جمع نطاق متصل باستخدام النقطتين (:)', qId: '43' },
    { fn: '=AVERAGE(A4:A9)', desc: 'حساب المتوسط الحسابي لنطاق خلايا', qId: '44-45' },
    { fn: '=COUNTA(A1:A10)', desc: 'عد جميع الخلايا غير الفارغة (أرقام ونصوص)', qId: '145' },
    { fn: '=TODAY()', desc: 'عرض التاريخ الحالي فقط (يتحدث يومياً)', qId: '143' },
    { fn: '=COS(RADIANS(A1))', desc: 'تحويل الزاوية لراديان ثم حساب جيب التمام', qId: '41' },
    { fn: '=DEGREES(ASIN(x))', desc: 'حساب الجيب العكسي بالدرجات', qId: '131' },
    { fn: '=IF(الشرط, نعم, لا)', desc: 'دالة الشرط المنطقي (تتوقف عند أول شرط يتحقق)', qId: '47' },
    { fn: '$F$2', desc: 'مرجع مطلق يثبت العمود والصف معاً عند السحب', qId: '134' },
    { fn: '=SLOPE / INTERCEPT', desc: 'حساب الميل والثابت لمعادلة خط الانحدار y=ax+b', qId: '130' },
  ];

  const errors = [
    { code: '#####', desc: 'الرقم أو التاريخ أكبر من عرض العمود (وسّع العمود)', qId: '56' },
    { code: '#DIV/0!', desc: 'قسمة على الصفر أو خلية فارغة', qId: '57' },
    { code: '#REF!', desc: 'مرجع خلية غير صحيح (تم حذف صف/عمود مرتبط بالصيغة)', qId: '58' },
    { code: '#NAME?', desc: 'اسم الدالة أو النطاق غير معروف أو مكتوب خطأ', qId: '54' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">خريطة الاختصارات والدوال والأخطاء للحفظ السريع</h1>
        <p className="text-sm text-slate-600 mt-1">
          ملخص مركز لكل ما ورد في أوراق التمارين؛ اضغط على أي بند لفتح المحاكاة التفاعلية الخاصة به.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
            اختصارات لوحة المفاتيح الأساسية
          </div>
          <div className="divide-y divide-slate-100">
            {shortcuts.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onOpenQuestion(s.qId)}
                className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-right hover:bg-slate-50 cursor-pointer"
              >
                <span className="text-xs text-slate-700">{s.desc}</span>
                <kbd
                  dir="ltr"
                  className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0"
                >
                  {s.key}
                </kbd>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
              الدوال والصيغ المطلوبة
            </div>
            <div className="divide-y divide-slate-100">
              {formulas.map((f) => (
                <button
                  key={f.fn}
                  type="button"
                  onClick={() => onOpenQuestion(f.qId)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-right hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-xs text-slate-700">{f.desc}</span>
                  <code
                    dir="ltr"
                    className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 rounded font-mono text-xs font-semibold text-[#107C41] whitespace-nowrap shrink-0"
                  >
                    {f.fn}
                  </code>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
              رسائل الخطأ في إكسيل
            </div>
            <div className="divide-y divide-slate-100">
              {errors.map((err) => (
                <button
                  key={err.code}
                  type="button"
                  onClick={() => onOpenQuestion(err.qId)}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-right hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-xs text-slate-700">{err.desc}</span>
                  <code
                    dir="ltr"
                    className="px-2 py-0.5 bg-red-50 border border-red-200 rounded font-mono text-xs font-bold text-red-700 whitespace-nowrap shrink-0"
                  >
                    {err.code}
                  </code>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const QuickQuizView: React.FC<{
  questions: ExcelQuestion[];
  onOpenQuestion: (id: string) => void;
}> = ({ questions, onOpenQuestion }) => {
  const mcqPool = useMemo(() => questions.filter((q) => q.mcqOptions && q.mcqOptions.length > 0), [questions]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const current = mcqPool[index];
  if (!current) return null;

  const handlePick = (label: string, isCorrect: boolean) => {
    if (picked !== null) return;
    setPicked(label);
    setAnsweredCount((c) => c + 1);
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    setPicked(null);
    setIndex((i) => (i + 1) % mcqPool.length);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          سؤال اختيار من متعدد {index + 1} من {mcqPool.length} · {current.numberLabel}
        </span>
        <span className="font-bold text-[#107C41] tabular-nums">
          النتيجة: {score} / {answeredCount}
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{current.questionText}</h2>

        <div className="space-y-2.5">
          {current.mcqOptions!.map((opt) => {
            const isPicked = picked === opt.label;
            const revealed = picked !== null;
            let cls = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
            if (revealed && opt.isCorrect) {
              cls = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold';
            } else if (isPicked && !opt.isCorrect) {
              cls = 'border-red-300 bg-red-50 text-red-900';
            }

            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handlePick(opt.label, opt.isCorrect)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm text-right cursor-pointer transition-colors ${cls}`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-slate-500">{opt.label}.</span>
                  <span dir="auto">{opt.text}</span>
                </span>
                {revealed && opt.isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                {isPicked && !opt.isCorrect && <XCircle className="w-4 h-4 text-red-700 shrink-0" />}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed">{current.simpleSummary}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenQuestion(current.id)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                شاهد محاكاة هذا السؤال في Excel
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#107C41] text-white hover:bg-[#0c6233] cursor-pointer"
              >
                السؤال التالي
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
