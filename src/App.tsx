import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALL_QUESTIONS, CORRECTION_QUESTIONS } from './data/questionsIndex';
import { CATEGORY_LABELS, QuestionCategory } from './types/excel';
import { ExcelStage } from './components/ExcelStage';
import { QuestionDeck } from './components/QuestionDeck';
import {
  CorrectionsView,
  DirectoryView,
  QuickQuizView,
  ReferenceSheetView,
} from './components/SecondaryViews';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type AppView = 'simulator' | 'directory' | 'corrections' | 'reference' | 'quiz';

const STORAGE_MASTERED_KEY = 'excel2010_mastered_ids_v1';

export default function App() {
  const [view, setView] = useState<AppView>('simulator');
  const [activeId, setActiveId] = useState<string>(ALL_QUESTIONS[0].id);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [simplifiedMode, setSimplifiedMode] = useState<boolean>(false);
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [stripSearch, setStripSearch] = useState<string>('');
  const [stripCategory, setStripCategory] = useState<QuestionCategory | 'all'>('all');

  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MASTERED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MASTERED_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore storage quota errors
    }
  }, [masteredIds]);

  const activeIndex = useMemo(
    () => Math.max(0, ALL_QUESTIONS.findIndex((q) => q.id === activeId)),
    [activeId]
  );
  const activeQuestion = ALL_QUESTIONS[activeIndex] || ALL_QUESTIONS[0];
  const currentStep = activeQuestion.steps[stepIndex] || activeQuestion.steps[0];

  const filteredStrip = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (stripCategory !== 'all' && q.category !== stripCategory) return false;
      if (!stripSearch.trim()) return true;
      const needle = stripSearch.trim().toLowerCase();
      return (
        q.id.toLowerCase().includes(needle) ||
        q.numberLabel.toLowerCase().includes(needle) ||
        q.title.toLowerCase().includes(needle)
      );
    });
  }, [stripSearch, stripCategory]);

  // Auto-play step progression
  useEffect(() => {
    if (!isAutoPlaying) return;
    if (stepIndex >= activeQuestion.steps.length - 1) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((s) => Math.min(s + 1, activeQuestion.steps.length - 1));
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, stepIndex, activeQuestion.steps.length]);

  const openQuestion = (id: string) => {
    setActiveId(id);
    setStepIndex(0);
    setIsAutoPlaying(false);
    setSelectedMcq(null);
    setView('simulator');
  };

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdvanceStep = () => {
    if (stepIndex < activeQuestion.steps.length - 1) {
      setStepIndex((s) => s + 1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('simulator')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            محاكي إكسيل التفاعلي
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setView('simulator')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                view === 'simulator' ? 'text-[#107C41] font-bold border-b-2 border-[#107C41]' : ''
              }`}
            >
              المحاكاة التفاعلية
            </button>
            <button
              type="button"
              onClick={() => setView('directory')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                view === 'directory' ? 'text-[#107C41] font-bold border-b-2 border-[#107C41]' : ''
              }`}
            >
              فهرس الأسئلة
            </button>
            <button
              type="button"
              onClick={() => setView('corrections')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                view === 'corrections' ? 'text-[#107C41] font-bold border-b-2 border-[#107C41]' : ''
              }`}
            >
              تصحيح الورقة ({CORRECTION_QUESTIONS.length})
            </button>
            <button
              type="button"
              onClick={() => setView('reference')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                view === 'reference' ? 'text-[#107C41] font-bold border-b-2 border-[#107C41]' : ''
              }`}
            >
              الاختصارات والدوال
            </button>
          </nav>

          {/* Zone 3: Primary Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setView(view === 'quiz' ? 'simulator' : 'quiz')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#107C41] rounded-lg hover:bg-[#0c6233] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {view === 'quiz' ? 'العودة للمحاكاة' : 'اختبر نفسك'}
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="flex md:hidden items-center gap-3 px-4 pb-2 overflow-x-auto text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setView('simulator')}
            className={`whitespace-nowrap shrink-0 px-2 py-1 ${view === 'simulator' ? 'text-[#107C41] font-bold' : ''}`}
          >
            المحاكاة
          </button>
          <button
            type="button"
            onClick={() => setView('directory')}
            className={`whitespace-nowrap shrink-0 px-2 py-1 ${view === 'directory' ? 'text-[#107C41] font-bold' : ''}`}
          >
            الفهرس
          </button>
          <button
            type="button"
            onClick={() => setView('corrections')}
            className={`whitespace-nowrap shrink-0 px-2 py-1 ${view === 'corrections' ? 'text-[#107C41] font-bold' : ''}`}
          >
            تصحيح الورقة ({CORRECTION_QUESTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setView('reference')}
            className={`whitespace-nowrap shrink-0 px-2 py-1 ${view === 'reference' ? 'text-[#107C41] font-bold' : ''}`}
          >
            الاختصارات والدوال
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6">
        {view === 'simulator' && (
          <div className="space-y-6">
            {/* Compact Toolbar Strip: Jump to any question or topic */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-52">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={stripSearch}
                    onChange={(e) => setStripSearch(e.target.value)}
                    placeholder="اكتب رقم السؤال (1 - 147)..."
                    className="w-full pr-8 pl-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#107C41]"
                  />
                </div>

                <select
                  value={stripCategory}
                  onChange={(e) => setStripCategory(e.target.value as QuestionCategory | 'all')}
                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#107C41]"
                >
                  <option value="all">كل الموضوعات ({ALL_QUESTIONS.length} وحدة)</option>
                  {(Object.keys(CATEGORY_LABELS) as QuestionCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-xs text-slate-500 tabular-nums">
                تم فهم {masteredIds.length} من أصل {ALL_QUESTIONS.length} سؤال/مجموعة · انقر على الأزرار المضاءة داخل الشاشة أو استعمل أزرار الخطوات
              </div>
            </div>

            {/* Quick Question Pill-Free Number Selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {filteredStrip.map((q) => {
                const isAct = q.id === activeQuestion.id;
                const isDone = masteredIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => openQuestion(q.id)}
                    title={q.title}
                    className={`px-2.5 py-1.5 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isAct
                        ? 'bg-[#107C41] text-white border-[#107C41] font-bold'
                        : q.pdfCorrection
                          ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                          : isDone
                            ? 'bg-emerald-50 text-[#107C41] border-emerald-200'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>

            {/* Two-Zone Sandbox Layout: Interactive Excel Stage + Control & Explanation Deck */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <ExcelStage snapshot={currentStep.state} onAdvanceStep={handleAdvanceStep} />
              </div>

              <div className="lg:col-span-5 xl:col-span-4">
                <QuestionDeck
                  question={activeQuestion}
                  stepIndex={stepIndex}
                  isAutoPlaying={isAutoPlaying}
                  simplifiedMode={simplifiedMode}
                  selectedMcq={selectedMcq}
                  isMastered={masteredIds.includes(activeQuestion.id)}
                  onPrevStep={() => {
                    setIsAutoPlaying(false);
                    setStepIndex((s) => Math.max(0, s - 1));
                  }}
                  onNextStep={() => {
                    setIsAutoPlaying(false);
                    handleAdvanceStep();
                  }}
                  onSelectStep={(idx) => {
                    setIsAutoPlaying(false);
                    setStepIndex(idx);
                  }}
                  onToggleAutoPlay={() => setIsAutoPlaying((p) => !p)}
                  onResetSteps={() => {
                    setIsAutoPlaying(false);
                    setStepIndex(0);
                  }}
                  onToggleSimplified={() => setSimplifiedMode((p) => !p)}
                  onSelectMcq={(label) => setSelectedMcq(label)}
                  onToggleMastered={() => toggleMastered(activeQuestion.id)}
                  onPrevQuestion={() => {
                    if (activeIndex > 0) openQuestion(ALL_QUESTIONS[activeIndex - 1].id);
                  }}
                  onNextQuestion={() => {
                    if (activeIndex < ALL_QUESTIONS.length - 1) openQuestion(ALL_QUESTIONS[activeIndex + 1].id);
                  }}
                  hasPrevQuestion={activeIndex > 0}
                  hasNextQuestion={activeIndex < ALL_QUESTIONS.length - 1}
                />
              </div>
            </div>
          </div>
        )}

        {view === 'directory' && (
          <DirectoryView
            questions={ALL_QUESTIONS}
            masteredIds={masteredIds}
            onOpenQuestion={openQuestion}
          />
        )}

        {view === 'corrections' && <CorrectionsView onOpenQuestion={openQuestion} />}

        {view === 'reference' && <ReferenceSheetView onOpenQuestion={openQuestion} />}

        {view === 'quiz' && <QuickQuizView questions={ALL_QUESTIONS} onOpenQuestion={openQuestion} />}
      </main>

      <OfflineIndicator />
    </div>
  );
}
