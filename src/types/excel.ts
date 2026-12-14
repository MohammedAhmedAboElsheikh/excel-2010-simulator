export type QuestionCategory =
  | 'files'
  | 'dataEntry'
  | 'formulas'
  | 'formatting'
  | 'chartsShapes'
  | 'pageView'
  | 'tablesData'
  | 'errorsShortcuts';

export type RibbonTabId =
  | 'file'
  | 'home'
  | 'insert'
  | 'pageLayout'
  | 'formulas'
  | 'data'
  | 'review'
  | 'view'
  | 'tableDesign'
  | 'drawingFormat'
  | 'pptInsert';

export interface CellStyle {
  value: string;
  formula?: string;
  bg?: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  border?: 'none' | 'thin' | 'red-double' | 'yellow' | 'green';
  align?: 'right' | 'center' | 'left';
  rotateDeg?: number;
  comment?: string;
  iconSet?: 'red-down' | 'green-circle' | 'green-up';
  colorScale?: 'red' | 'yellow' | 'green';
  isError?: boolean;
  hyperlink?: boolean;
  filterArrow?: boolean;
  shrinkToFit?: boolean;
  wrapText?: boolean;
  selected?: boolean;
}

export interface DialogSnapshot {
  kind:
    | 'saveAs'
    | 'backstage'
    | 'options'
    | 'protect'
    | 'formatCells'
    | 'condFormat'
    | 'printTitles'
    | 'headerFooter'
    | 'insertTable'
    | 'removeDuplicates'
    | 'textToColumns'
    | 'dataValidation'
    | 'pptAction'
    | 'pageLayoutView'
    | 'chart'
    | 'shapes';
  title: string;
  fields: { label: string; value: string; active?: boolean }[];
  note?: string;
  chartConfig?: {
    type: 'line' | 'bar' | 'scatter';
    title: string;
    xLabel: string;
    yLabel: string;
    points: { label: string; x: number; y: number }[];
    regressionLine?: { slope: number; intercept: number };
  };
  shapesConfig?: {
    grouped: boolean;
    rotationDeg: number;
    order: string[];
    arrowOnTop: boolean;
  };
}

export interface ExcelSnapshot {
  workbookName?: string;
  activeTab: RibbonTabId;
  highlightTarget?: string;
  sheetTabs?: string[];
  activeSheet?: string;
  hiddenSheets?: string[];
  sheetRtl?: boolean;
  activeCell?: string;
  selectedRange?: string;
  formulaBar?: string;
  cells?: Record<string, CellStyle>;
  frozenRow?: number;
  frozenCol?: number;
  hiddenRow?: number;
  groupedCols?: boolean;
  printArea?: string;
  showGridlines?: boolean;
  showHeadings?: boolean;
  shortcutKeys?: string[];
  dialog?: DialogSnapshot;
  isPowerPoint?: boolean;
  appClosed?: boolean;
  workbookClosed?: boolean;
}

export interface SimStep {
  title: string;
  actionText: string;
  whyText: string;
  simpleText: string;
  state: ExcelSnapshot;
}

export interface McqOption {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
}

export interface PdfCorrection {
  handwrittenClaim: string;
  verifiedTruth: string;
  reason: string;
}

export interface ExcelQuestion {
  id: string;
  sortOrder: number;
  numberLabel: string;
  page: number;
  category: QuestionCategory;
  title: string;
  questionText: string;
  mcqOptions?: McqOption[];
  directAnswer?: string;
  pdfCorrection?: PdfCorrection;
  simpleSummary: string;
  memoryHook: string;
  steps: SimStep[];
}

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  files: 'الملفات والحفظ والخيارات',
  dataEntry: 'الإدخال والتعبئة التلقائية',
  formulas: 'الصيغ والدوال الحسابية',
  formatting: 'التنسيق والحدود والشرطي',
  chartsShapes: 'المخططات والأشكال والصور',
  pageView: 'إعداد الصفحة والطباعة والعرض',
  tablesData: 'الجداول والفرز والتصفية',
  errorsShortcuts: 'رسائل الخطأ والاختصارات',
};
