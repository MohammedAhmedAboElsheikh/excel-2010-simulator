import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS, ExcelQuestion } from '../types/excel';

interface QuestionDeckProps {
  question: ExcelQuestion;
  stepIndex: number;
  isAutoPlaying: boolean;
  simplifiedMode: boolean;
  selectedMcq: string | null;
  isMastered: boolean;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSelectStep: (idx: number) => void;
  onToggleAutoPlay: () => void;
  onResetSteps: () => void;
  onToggleSimplified: () => void;
  onSelectMcq: (label: string) => void;
  onToggleMastered: () => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  hasPrevQuestion: boolean;
  hasNextQuestion: boolean;
}

export const QuestionDeck: React.FC<QuestionDeckProps> = ({
  question,
  stepIndex,
  isAutoPlaying,
  simplifiedMode,
  selectedMcq,
  isMastered,
  onPrevStep,
  onNextStep,
  onSelectStep,
  onToggleAutoPlay,
  onResetSteps,
  onToggleSimplified,
  onSelectMcq,
  onToggleMastered,
  onPrevQuestion,
  onNextQuestion,
  hasPrevQuestion,
  hasNextQuestion,
}) => {
  const currentStep = question.steps[stepIndex] || question.steps[0];
  const totalSteps = question.steps.length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5">
      {/* Unboxed Metadata + Prev/Next Question Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-bold text-[#107C41]">{question.numberLabel}</span>
          <span aria-hidden="true">·</span>
          <span>صفحة {question.page}</span>
          <span aria-hidden="true">·</span>
          <span>{CATEGORY_LABELS[question.category]}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevQuestion}
            disabled={!hasPrevQuestion}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span>السابق</span>
          </button>
          <button
            type="button"
            onClick={onNextQuestion}
            disabled={!hasNextQuestion}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <span>التالي</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Question Title & Exact Text */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 leading-snug" style={{ textWrap: 'balance' }}>
          {question.title}
        </h2>
        <p className="mt-2 text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
          {question.questionText}
        </p>
      </div>

      {/* Interactive MCQ Check (if MCQ) or Direct Verified Answer */}
      {question.mcqOptions ? (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500">اختبر إجابتك أولاً:</div>
          <div className="grid grid-cols-1 gap-2">
            {question.mcqOptions.map((opt) => {
              const chosen = selectedMcq === opt.label;
              const showFeedback = selectedMcq !== null;
              let btnStyle = 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
              if (showFeedback && opt.isCorrect) {
                btnStyle = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold';
              } else if (chosen && !opt.isCorrect) {
                btnStyle = 'border-red-300 bg-red-50 text-red-900';
              }

              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onSelectMcq(opt.label)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs text-right transition-colors cursor-pointer ${btnStyle}`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-500 w-5">{opt.label}.</span>
                    <span dir="auto">{opt.text}</span>
                  </span>
                  {showFeedback && opt.isCorrect && (
                    <span className="flex items-center gap-1 text-emerald-700 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>صحيح</span>
                    </span>
                  )}
                  {chosen && !opt.isCorrect && (
                    <span className="flex items-center gap-1 text-red-700 whitespace-nowrap shrink-0">
                      <XCircle className="w-4 h-4" />
                      <span>خطأ</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        question.directAnswer && (
          <div className="border border-emerald-200 bg-emerald-50/60 rounded-lg p-3">
            <div className="text-xs font-bold text-[#107C41] mb-1">الإجابة والخطوات الصحيحة:</div>
            <div className="text-xs text-slate-800 leading-relaxed" dir="auto">
              {question.directAnswer}
            </div>
          </div>
        )
      )}

      {/* PDF Correction Notice (if handwritten note in PDF had an error) */}
      {question.pdfCorrection && (
        <div className="border border-amber-300 bg-amber-50/70 rounded-lg p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>تنبيه ومراجعة: تصحيح علامة خطأ في الورقة المطبوعة</span>
          </div>
          <p className="text-xs text-amber-900/90 leading-relaxed">
            <span className="font-semibold">المكتوب بالورقة: </span>
            {question.pdfCorrection.handwrittenClaim}
          </p>
          <p className="text-xs text-emerald-900 leading-relaxed font-semibold">
            <span>الصواب المؤكد: </span>
            {question.pdfCorrection.verifiedTruth}
          </p>
          <p className="text-xs text-slate-700 leading-relaxed">{question.pdfCorrection.reason}</p>
        </div>
      )}

      {/* Step-by-Step Playback Controls */}
      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800">
            محاكاة التنفيذ · الخطوة {stepIndex + 1} من {totalSteps}
          </span>
          <div className="flex items-center gap-1">
            {question.steps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectStep(idx)}
                aria-label={`الخطوة ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIndex ? 'w-6 bg-[#107C41]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={stepIndex === 0}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            الخطوة السابقة
          </button>
          <button
            type="button"
            onClick={onNextStep}
            disabled={stepIndex >= totalSteps - 1}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#107C41] text-white hover:bg-[#0c6233] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
          >
            الخطوة التالية
          </button>
          <button
            type="button"
            onClick={onToggleAutoPlay}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoPlaying ? 'إيقاف' : 'تشغيل تلقائي'}</span>
          </button>
          <button
            type="button"
            onClick={onResetSteps}
            title="إعادة من الخطوة الأولى"
            className="p-2 text-xs rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Active Step Card: What + Why */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2.5">
          <div>
            <div className="text-xs font-bold text-slate-900">{currentStep.title}</div>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">{currentStep.actionText}</p>
          </div>

          <div className="border-t border-slate-200 pt-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0284c7]">
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>لماذا اخترنا هذه الخطوة؟</span>
            </div>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">
              {simplifiedMode ? currentStep.simpleText : currentStep.whyText}
            </p>
          </div>
        </div>
      </div>

      {/* Simplify / Re-explain Toggle + Memory Hook */}
      <div className="space-y-3 border-t border-slate-200 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleSimplified}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              simplifiedMode
                ? 'bg-sky-50 border-sky-300 text-sky-900'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#0284c7]" />
            <span>{simplifiedMode ? 'عرض الشرح الأكاديمي المفصل' : 'بسّط الشرح وأعد التوضيح'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMastered}
            className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              isMastered
                ? 'bg-emerald-50 border-emerald-300 text-[#107C41]'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isMastered ? 'تم الفهم والحفظ' : 'علّم كمفهوم'}</span>
          </button>
        </div>

        {simplifiedMode && (
          <div className="border border-sky-200 bg-sky-50/70 rounded-lg p-3 space-y-1.5">
            <div className="text-xs font-bold text-sky-900">الشرح المبسط بالعامية:</div>
            <p className="text-xs text-slate-800 leading-relaxed">{question.simpleSummary}</p>
          </div>
        )}

        <div className="border border-slate-200 bg-slate-50/80 rounded-lg p-3 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-slate-900">قاعدة الحفظ السريعة: </span>
            {question.memoryHook}
          </div>
        </div>
      </div>
    </div>
  );
};
