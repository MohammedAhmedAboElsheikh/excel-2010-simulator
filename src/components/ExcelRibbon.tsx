import React from 'react';
import {
  AlignCenter,
  BarChart3,
  Bold,
  Calculator,
  ClipboardCopy,
  ClipboardPaste,
  Columns3,
  Download,
  FileSpreadsheet,
  Filter,
  FolderOpen,
  GitBranch,
  Grid3x3,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Link2,
  Lock,
  MessageSquarePlus,
  Minus,
  PaintBucket,
  Palette,
  Printer,
  RotateCw,
  Save,
  Scissors,
  Settings,
  Shapes,
  ShieldCheck,
  Sigma,
  Sparkles,
  Table as TableIcon,
  Trash2,
  Undo2,
  WrapText,
} from 'lucide-react';
import { RibbonTabId } from '../types/excel';

interface ExcelRibbonProps {
  activeTab: RibbonTabId;
  onSelectTab: (tab: RibbonTabId) => void;
  highlightTarget?: string;
  onActionClick?: (targetId: string) => void;
  isPowerPoint?: boolean;
}

interface RibbonBtn {
  id: string;
  label: string;
  group: string;
  icon: React.ReactNode;
}

const TABS: { id: RibbonTabId; label: string; contextual?: boolean }[] = [
  { id: 'file', label: 'ملف' },
  { id: 'home', label: 'الصفحة الرئيسية' },
  { id: 'insert', label: 'إدراج' },
  { id: 'pageLayout', label: 'تخطيط الصفحة' },
  { id: 'formulas', label: 'صيغ' },
  { id: 'data', label: 'بيانات' },
  { id: 'review', label: 'مراجعة' },
  { id: 'view', label: 'عرض' },
  { id: 'tableDesign', label: 'أدوات الجدول · تصميم', contextual: true },
  { id: 'drawingFormat', label: 'أدوات الرسم/الصورة · تنسيق', contextual: true },
];

const PPT_TABS: { id: RibbonTabId; label: string; contextual?: boolean }[] = [
  { id: 'file', label: 'ملف' },
  { id: 'home', label: 'الشريط الرئيسي' },
  { id: 'pptInsert', label: 'إدراج' },
  { id: 'view', label: 'عرض' },
];

const TAB_BUTTONS: Record<RibbonTabId, RibbonBtn[]> = {
  file: [
    { id: 'btn-info', label: 'معلومات (حماية)', group: 'إدارة', icon: <Lock className="w-4 h-4" /> },
    { id: 'btn-new-blank', label: 'جديد (مصنف فارغ)', group: 'إدارة', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'btn-save-as', label: 'حفظ باسم', group: 'حفظ', icon: <Save className="w-4 h-4" /> },
    { id: 'btn-print', label: 'طباعة', group: 'طباعة', icon: <Printer className="w-4 h-4" /> },
    { id: 'btn-options', label: 'خيارات', group: 'إعدادات', icon: <Settings className="w-4 h-4" /> },
    { id: 'btn-close-file', label: 'إغلاق', group: 'إنهاء', icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'btn-exit-app', label: 'إنهاء البرنامج', group: 'إنهاء', icon: <Trash2 className="w-4 h-4" /> },
  ],
  home: [
    { id: 'btn-paste', label: 'لصق', group: 'الحافظة', icon: <ClipboardPaste className="w-4 h-4" /> },
    { id: 'btn-copy', label: 'نسخ', group: 'الحافظة', icon: <ClipboardCopy className="w-4 h-4" /> },
    { id: 'btn-cut', label: 'قص', group: 'الحافظة', icon: <Scissors className="w-4 h-4" /> },
    { id: 'btn-borders', label: 'حدود', group: 'خط', icon: <Grid3x3 className="w-4 h-4" /> },
    { id: 'btn-bold', label: 'غامق', group: 'خط', icon: <Bold className="w-4 h-4" /> },
    { id: 'btn-orientation-text', label: 'الاتجاه (ab)', group: 'محاذاة', icon: <RotateCw className="w-4 h-4" /> },
    { id: 'btn-wrap-text', label: 'التفاف النص', group: 'محاذاة', icon: <WrapText className="w-4 h-4" /> },
    { id: 'btn-merge', label: 'دمج وتوسيط', group: 'محاذاة', icon: <AlignCenter className="w-4 h-4" /> },
    { id: 'btn-currency', label: 'رقم / عملة €', group: 'رقم', icon: <Calculator className="w-4 h-4" /> },
    { id: 'btn-cond-format', label: 'تنسيق شرطي', group: 'أنماط', icon: <Palette className="w-4 h-4" /> },
    { id: 'btn-delete-cells', label: 'حذف', group: 'خلايا', icon: <Trash2 className="w-4 h-4" /> },
    { id: 'btn-fill-series', label: 'تعبئة > سلسلة', group: 'تحرير', icon: <Download className="w-4 h-4" /> },
  ],
  insert: [
    { id: 'btn-insert-table', label: 'جدول', group: 'جداول', icon: <TableIcon className="w-4 h-4" /> },
    { id: 'btn-picture', label: 'صورة', group: 'رسومات توضيحية', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'btn-shapes', label: 'أشكال', group: 'رسومات توضيحية', icon: <Shapes className="w-4 h-4" /> },
    { id: 'btn-chart-col', label: 'عمود', group: 'مخططات', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'btn-chart-line', label: 'خط', group: 'مخططات', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'btn-chart-scatter', label: 'مبعثر', group: 'مخططات', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'btn-hyperlink', label: 'ارتباط تشعبي', group: 'ارتباطات', icon: <Link2 className="w-4 h-4" /> },
    { id: 'btn-header-footer', label: 'الرأس والتذييل', group: 'نص', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'btn-object', label: 'كائن (Object)', group: 'نص', icon: <Layers className="w-4 h-4" /> },
  ],
  pageLayout: [
    { id: 'btn-orientation', label: 'الاتجاه', group: 'إعداد الصفحة', icon: <RotateCw className="w-4 h-4" /> },
    { id: 'btn-page-size', label: 'الحجم (B5)', group: 'إعداد الصفحة', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'btn-print-area', label: 'ناحية الطباعة', group: 'إعداد الصفحة', icon: <Printer className="w-4 h-4" /> },
    { id: 'btn-breaks', label: 'فواصل', group: 'إعداد الصفحة', icon: <Minus className="w-4 h-4" /> },
    { id: 'btn-print-titles', label: 'طباعة العناوين', group: 'إعداد الصفحة', icon: <TableIcon className="w-4 h-4" /> },
    { id: 'btn-sheet-rtl', label: 'ورقة من اليمين لليسار', group: 'خيارات الورقة', icon: <Columns3 className="w-4 h-4" /> },
  ],
  formulas: [
    { id: 'btn-autosum', label: 'جمع تلقائي (Σ)', group: 'مكتبة الدالات', icon: <Sigma className="w-4 h-4" /> },
    { id: 'btn-math-trig', label: 'رياضيات ومثلثات', group: 'مكتبة الدالات', icon: <Calculator className="w-4 h-4" /> },
    { id: 'btn-calc-options', label: 'خيارات الحساب', group: 'حساب', icon: <Settings className="w-4 h-4" /> },
  ],
  data: [
    { id: 'btn-filter', label: 'تصفية', group: 'فرز وتصفية', icon: <Filter className="w-4 h-4" /> },
    { id: 'btn-text-to-columns', label: 'النص إلى أعمدة', group: 'أدوات البيانات', icon: <Columns3 className="w-4 h-4" /> },
    { id: 'btn-remove-duplicates', label: 'إزالة التكرارات', group: 'أدوات البيانات', icon: <Trash2 className="w-4 h-4" /> },
    { id: 'btn-data-validation', label: 'التحقق من صحة البيانات', group: 'أدوات البيانات', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'btn-group-data', label: 'تجميع', group: 'مخطط تفصيلي', icon: <Layers className="w-4 h-4" /> },
  ],
  review: [
    { id: 'btn-new-comment', label: 'تعليق جديد', group: 'تعليقات', icon: <MessageSquarePlus className="w-4 h-4" /> },
    { id: 'btn-protect-sheet', label: 'حماية الورقة', group: 'تغييرات', icon: <Lock className="w-4 h-4" /> },
    { id: 'btn-protect-workbook', label: 'حماية المصنف', group: 'تغييرات', icon: <ShieldCheck className="w-4 h-4" /> },
  ],
  view: [
    { id: 'btn-normal-view', label: 'عادي', group: 'طرق عرض المصنف', icon: <TableIcon className="w-4 h-4" /> },
    { id: 'btn-page-layout-view', label: 'تخطيط الصفحة', group: 'طرق عرض المصنف', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'btn-freeze-panes', label: 'تجميد الأجزاء', group: 'نافذة', icon: <Lock className="w-4 h-4" /> },
  ],
  tableDesign: [
    { id: 'btn-table-name', label: 'اسم الجدول (خصائص)', group: 'خصائص', icon: <TableIcon className="w-4 h-4" /> },
    { id: 'btn-change-chart', label: 'تغيير نوع التخطيط', group: 'النوع (مخطط)', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'btn-header-row', label: 'صف الرؤوس', group: 'خيارات النمط', icon: <LayoutGrid className="w-4 h-4" /> },
  ],
  drawingFormat: [
    { id: 'btn-remove-bg', label: 'إزالة الخلفية', group: 'ضبط', icon: <PaintBucket className="w-4 h-4" /> },
    { id: 'btn-group-shapes', label: 'تجميع', group: 'ترتيب', icon: <Layers className="w-4 h-4" /> },
    { id: 'btn-bring-front', label: 'إحضار إلى المقدمة', group: 'ترتيب', icon: <Shapes className="w-4 h-4" /> },
    { id: 'btn-rotate-obj', label: 'استدارة', group: 'ترتيب', icon: <RotateCw className="w-4 h-4" /> },
  ],
  pptInsert: [
    { id: 'btn-hyperlink', label: 'ارتباط تشعبي', group: 'ارتباطات', icon: <Link2 className="w-4 h-4" /> },
    { id: 'btn-ppt-action', label: 'إجراء (Action)', group: 'ارتباطات', icon: <Sparkles className="w-4 h-4" /> },
  ],
};

export const ExcelRibbon: React.FC<ExcelRibbonProps> = ({
  activeTab,
  onSelectTab,
  highlightTarget,
  onActionClick,
  isPowerPoint,
}) => {
  const tabsToShow = isPowerPoint ? PPT_TABS : TABS;
  const buttons = TAB_BUTTONS[activeTab] || TAB_BUTTONS.home;

  const grouped = buttons.reduce<Record<string, RibbonBtn[]>>((acc, btn) => {
    if (!acc[btn.group]) acc[btn.group] = [];
    acc[btn.group].push(btn);
    return acc;
  }, {});

  const accentBg = isPowerPoint ? 'bg-[#B7472A]' : 'bg-[#107C41]';
  const accentText = isPowerPoint ? 'text-[#B7472A]' : 'text-[#107C41]';

  return (
    <div className="border-b border-slate-200 bg-white select-none">
      {/* Tabs Strip */}
      <div className="flex items-center gap-1 px-2 pt-1.5 bg-slate-100 border-b border-slate-200 overflow-x-auto">
        {tabsToShow.map((tab) => {
          const isActive = activeTab === tab.id;
          const isFile = tab.id === 'file';
          const isTarget = highlightTarget === `ribbon-${tab.id}`;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onSelectTab(tab.id);
                if (isTarget && onActionClick) onActionClick(`ribbon-${tab.id}`);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-t-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isFile
                  ? `${accentBg} text-white hover:opacity-95`
                  : isActive
                    ? `bg-white ${accentText} border-t border-x border-slate-200 -mb-px`
                    : tab.contextual
                      ? 'text-amber-700 bg-amber-50/70 hover:bg-amber-100/70'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              } ${isTarget ? 'ring-2 ring-emerald-500 target-highlight' : ''}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Groups & Command Buttons */}
      <div className="flex items-stretch gap-2 px-3 py-2 overflow-x-auto bg-white min-h-[72px]">
        {Object.entries(grouped).map(([groupName, groupBtns], idx) => (
          <div
            key={groupName}
            className={`flex flex-col justify-between px-2 ${
              idx < Object.entries(grouped).length - 1 ? 'border-l border-slate-200' : ''
            }`}
          >
            <div className="flex items-center gap-1.5">
              {groupBtns.map((btn) => {
                const isTarget = highlightTarget === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => onActionClick?.(btn.id)}
                    className={`flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isTarget
                        ? 'bg-emerald-50 text-emerald-900 ring-2 ring-[#107C41] target-highlight font-bold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className={isTarget ? 'text-[#107C41]' : 'text-slate-600'}>{btn.icon}</span>
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-[10px] text-slate-400 text-center pt-1 whitespace-nowrap">
              {groupName}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const QuickAccessUndoButton: React.FC<{
  highlighted?: boolean;
  onClick?: () => void;
}> = ({ highlighted, onClick }) => (
  <button
    type="button"
    title="تراجع (Ctrl + Z)"
    onClick={onClick}
    className={`p-1 rounded transition-colors cursor-pointer ${
      highlighted
        ? 'bg-amber-300 text-slate-900 ring-2 ring-amber-400 target-highlight'
        : 'text-white/90 hover:bg-white/15'
    }`}
  >
    <Undo2 className="w-3.5 h-3.5" />
  </button>
);
