import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Circle,
  FileSpreadsheet,
  Keyboard,
  Lock,
  Minus,
  Presentation,
  Save,
  Square,
  X,
} from 'lucide-react';
import { CellStyle, DialogSnapshot, ExcelSnapshot, RibbonTabId } from '../types/excel';
import { ExcelRibbon, QuickAccessUndoButton } from './ExcelRibbon';

interface ExcelStageProps {
  snapshot: ExcelSnapshot;
  onAdvanceStep?: () => void;
}

const DEFAULT_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const DEFAULT_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function parseCellRef(ref: string): { col: string; row: number } | null {
  const m = /^([A-Z]+)(\d+)$/.exec(ref.trim());
  if (!m) return null;
  return { col: m[1], row: Number(m[2]) };
}

function colToNum(col: string): number {
  let n = 0;
  for (let i = 0; i < col.length; i++) {
    n = n * 26 + (col.charCodeAt(i) - 64);
  }
  return n;
}

function getSmartGridAxes(snapshot: ExcelSnapshot) {
  const colSet = new Set<string>(DEFAULT_COLS);
  const rowSet = new Set<number>(DEFAULT_ROWS);

  const refs: string[] = [];
  if (snapshot.activeCell) refs.push(snapshot.activeCell);
  if (snapshot.cells) refs.push(...Object.keys(snapshot.cells));

  refs.forEach((r) => {
    const parsed = parseCellRef(r);
    if (parsed) {
      colSet.add(parsed.col);
      rowSet.add(parsed.row);
    }
  });

  if (snapshot.selectedRange) {
    const parts = snapshot.selectedRange.split(':');
    parts.forEach((p) => {
      const parsed = parseCellRef(p.replace(/[^A-Z0-9]/g, ''));
      if (parsed) {
        colSet.add(parsed.col);
        rowSet.add(parsed.row);
      }
    });
  }

  // Keep grid tidy: at most 11 columns & 11 rows, always preserving special referenced columns/rows
  let cols = Array.from(colSet).sort((a, b) => colToNum(a) - colToNum(b));
  if (cols.length > 10) {
    const specialCols = cols.filter((c) => !DEFAULT_COLS.includes(c));
    const baseSlice = DEFAULT_COLS.slice(0, Math.max(4, 10 - specialCols.length));
    cols = Array.from(new Set([...baseSlice, ...specialCols])).sort((a, b) => colToNum(a) - colToNum(b));
  }

  let rows = Array.from(rowSet).sort((a, b) => a - b);
  if (rows.length > 11) {
    const specialRows = rows.filter((r) => !DEFAULT_ROWS.includes(r));
    const baseSlice = DEFAULT_ROWS.slice(0, Math.max(5, 11 - specialRows.length));
    rows = Array.from(new Set([...baseSlice, ...specialRows])).sort((a, b) => a - b);
  }

  return { cols, rows };
}

function isCellInRange(col: string, row: number, range?: string): boolean {
  if (!range) return false;
  if (range.includes('الورقة بالكامل')) return true;
  if (range === `${col}:${col}`) return true;
  if (range === `${row}:${row}`) return true;
  const m = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(range.trim());
  if (!m) return false;
  const c1 = colToNum(m[1]);
  const r1 = Number(m[2]);
  const c2 = colToNum(m[3]);
  const r2 = Number(m[4]);
  const c = colToNum(col);
  return c >= Math.min(c1, c2) && c <= Math.max(c1, c2) && row >= Math.min(r1, r2) && row <= Math.max(r1, r2);
}

const ChartRenderer: React.FC<{ config: NonNullable<DialogSnapshot['chartConfig']> }> = ({ config }) => {
  const width = 420;
  const height = 220;
  const padL = 44;
  const padR = 20;
  const padT = 24;
  const padB = 34;

  const maxY = Math.max(...config.points.map((p) => p.y), 10);
  const minX = Math.min(...config.points.map((p) => p.x));
  const maxX = Math.max(...config.points.map((p) => p.x));

  const mapY = (y: number) => height - padB - (y / (maxY * 1.12)) * (height - padT - padB);
  const mapX = (x: number, idx: number) => {
    if (config.type === 'scatter') {
      const span = maxX - minX || 1;
      return padL + ((x - minX) / span) * (width - padL - padR);
    }
    const step = (width - padL - padR) / Math.max(config.points.length, 1);
    return padL + step * idx + step / 2;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3">
      <div className="text-xs font-bold text-slate-800 text-center mb-2">{config.title}</div>
      <div dir="ltr">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const yVal = Math.round(maxY * 1.12 * t);
          const yPos = mapY(yVal);
          return (
            <g key={t}>
              <line x1={padL} y1={yPos} x2={width - padR} y2={yPos} stroke="#e2e8f0" strokeWidth="1" />
              <text x={padL - 6} y={yPos + 3} fontSize="9" fill="#64748b" textAnchor="end">
                {yVal}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={height - padB} stroke="#94a3b8" strokeWidth="1.5" />
        <line x1={padL} y1={height - padB} x2={width - padR} y2={height - padB} stroke="#94a3b8" strokeWidth="1.5" />

        {/* Bar chart */}
        {config.type === 'bar' &&
          config.points.map((pt, idx) => {
            const step = (width - padL - padR) / config.points.length;
            const barW = Math.min(34, step * 0.56);
            const cx = mapX(pt.x, idx);
            const yTop = mapY(pt.y);
            const barH = height - padB - yTop;
            return (
              <g key={pt.label}>
                <rect x={cx - barW / 2} y={yTop} width={barW} height={Math.max(2, barH)} fill="#107C41" rx="2" />
                <text x={cx} y={height - padB + 14} fontSize="9" fill="#334155" textAnchor="middle">
                  {pt.label}
                </text>
              </g>
            );
          })}

        {/* Line chart */}
        {config.type === 'line' && (
          <>
            <polyline
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              points={config.points.map((pt, idx) => `${mapX(pt.x, idx)},${mapY(pt.y)}`).join(' ')}
            />
            {config.points.map((pt, idx) => (
              <g key={pt.label}>
                <circle cx={mapX(pt.x, idx)} cy={mapY(pt.y)} r="4" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
                <text x={mapX(pt.x, idx)} y={height - padB + 14} fontSize="9" fill="#334155" textAnchor="middle">
                  {pt.label}
                </text>
              </g>
            ))}
          </>
        )}

        {/* Scatter + Regression */}
        {config.type === 'scatter' && (
          <>
            {config.regressionLine && (
              <line
                x1={mapX(minX, 0)}
                y1={mapY(config.regressionLine.slope * minX + config.regressionLine.intercept)}
                x2={mapX(maxX, 0)}
                y2={mapY(config.regressionLine.slope * maxX + config.regressionLine.intercept)}
                stroke="#d97706"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}
            {config.points.map((pt, idx) => (
              <g key={idx}>
                <circle cx={mapX(pt.x, idx)} cy={mapY(pt.y)} r="4" fill="#107C41" />
                <text x={mapX(pt.x, idx)} y={height - padB + 14} fontSize="8" fill="#475569" textAnchor="middle">
                  {pt.x}
                </text>
              </g>
            ))}
          </>
        )}
      </svg>
      </div>
      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 px-2">
        <span>المحور الأفقي: {config.xLabel}</span>
        <span>المحور الرأسي: {config.yLabel}</span>
      </div>
    </div>
  );
};

const ShapesRenderer: React.FC<{ config: NonNullable<DialogSnapshot['shapesConfig']> }> = ({ config }) => {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col items-center justify-center">
      <div
        className={`relative w-64 h-36 flex items-center justify-center transition-transform duration-300 ${
          config.grouped ? 'border-2 border-dashed border-[#107C41] rounded-lg bg-white/80' : ''
        }`}
        style={{ transform: `rotate(${config.rotationDeg}deg)` }}
      >
        {config.grouped && (
          <span className="absolute -top-3 right-2 bg-emerald-50 text-[#107C41] text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200">
            مجمّع ({config.rotationDeg}°)
          </span>
        )}
        <div className="relative flex items-center justify-center w-full h-full">
          {/* Layered shapes */}
          <div className="w-16 h-16 rounded-full bg-sky-200 border-2 border-sky-600 flex items-center justify-center text-[10px] font-bold text-sky-900 -ml-3 z-10">
            دائرة
          </div>
          <div className="w-16 h-12 bg-amber-100 border-2 border-amber-600 flex items-center justify-center text-[10px] font-bold text-amber-900 -ml-3 z-20">
            مستطيل
          </div>
          <div className="w-14 h-14 bg-indigo-100 border-2 border-indigo-600 flex items-center justify-center text-[10px] font-bold text-indigo-900 -ml-3 z-30">
            مثلث
          </div>
          <div
            className={`w-14 h-14 bg-emerald-600 text-white rounded flex flex-col items-center justify-center text-[10px] font-bold shadow-sm transition-all ${
              config.arrowOnTop ? 'z-40 ring-2 ring-amber-400 scale-105 -mr-4' : 'z-0'
            }`}
          >
            <ArrowDown className="w-5 h-5" />
            <span>سهم</span>
          </div>
        </div>
      </div>
      <div className="text-[11px] text-slate-600 mt-3 text-center">
        {config.arrowOnTop ? 'تم فك التجميع ووضع السهم في المقدمة (الأعلى)' : 'ترتيب الأشكال في ورقة العمل'}
      </div>
    </div>
  );
};

export const ExcelStage: React.FC<ExcelStageProps> = ({ snapshot, onAdvanceStep }) => {
  const [userTab, setUserTab] = useState<RibbonTabId>(snapshot.activeTab);

  useEffect(() => {
    setUserTab(snapshot.activeTab);
  }, [snapshot.activeTab, snapshot]);

  const { cols, rows } = getSmartGridAxes(snapshot);
  const workbookTitle = snapshot.workbookName || 'مصنف1.xlsx';
  const sheetTabs = snapshot.sheetTabs || ['ورقة 1', 'ورقة 2', 'ورقة 3'];
  const activeSheet = snapshot.activeSheet || sheetTabs[0];
  const isRtl = snapshot.sheetRtl !== false;

  const handleActionClick = (targetId: string) => {
    if (snapshot.highlightTarget === targetId && onAdvanceStep) {
      onAdvanceStep();
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
      {/* Window Title Bar */}
      <div
        className={`flex items-center justify-between px-3 py-2 text-white text-xs ${
          snapshot.isPowerPoint ? 'bg-[#B7472A]' : 'bg-[#107C41]'
        }`}
      >
        <div className="flex items-center gap-2">
          {snapshot.isPowerPoint ? (
            <Presentation className="w-4 h-4 shrink-0" />
          ) : (
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
          )}
          <div className="flex items-center gap-1 border-l border-white/25 pl-2">
            <button
              type="button"
              title="حفظ"
              onClick={() => handleActionClick('qat-save')}
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
            <QuickAccessUndoButton
              highlighted={snapshot.highlightTarget === 'qat-undo'}
              onClick={() => handleActionClick('qat-undo')}
            />
          </div>
          <span className="font-semibold truncate max-w-[260px]" dir="auto">
            {snapshot.isPowerPoint ? 'عرض تقديمي1 - Microsoft PowerPoint' : `${workbookTitle} - Microsoft Excel`}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="p-1 opacity-75">
            <Minus className="w-3.5 h-3.5" />
          </span>
          <span className="p-1 opacity-75">
            <Square className="w-3 h-3" />
          </span>
          <button
            type="button"
            onClick={() => handleActionClick('btn-exit-app')}
            className={`p-1 rounded hover:bg-red-600 cursor-pointer ${
              snapshot.highlightTarget === 'btn-exit-app' ? 'bg-red-600 ring-2 ring-white target-highlight' : ''
            }`}
            title="إغلاق"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Ribbon */}
      <ExcelRibbon
        activeTab={userTab}
        onSelectTab={setUserTab}
        highlightTarget={snapshot.highlightTarget}
        onActionClick={handleActionClick}
        isPowerPoint={snapshot.isPowerPoint}
      />

      {/* Name Box & Formula Bar */}
      {!snapshot.isPowerPoint && (
        <div className="flex items-center gap-2 px-2 py-1.5 bg-slate-50 border-b border-slate-200 text-xs" dir="ltr">
          <button
            type="button"
            onClick={() => handleActionClick('name-box')}
            className={`min-w-[84px] px-2 py-1 bg-white border rounded font-mono text-slate-800 text-center cursor-pointer ${
              snapshot.highlightTarget === 'name-box'
                ? 'border-[#107C41] ring-2 ring-emerald-500/40 target-highlight font-bold'
                : 'border-slate-300'
            }`}
            title="مربع الاسم (Name Box)"
          >
            {snapshot.selectedRange || snapshot.activeCell || 'A1'}
          </button>
          <span className="text-slate-400 font-serif italic font-bold px-1 select-none">fx</span>
          <div
            onClick={() => handleActionClick('formula-bar')}
            className={`flex-1 px-2.5 py-1 bg-white border rounded font-mono text-xs min-h-[28px] flex items-center cursor-pointer overflow-x-auto ${
              snapshot.highlightTarget === 'formula-bar'
                ? 'border-[#107C41] ring-2 ring-emerald-500/40 target-highlight text-emerald-900 font-semibold'
                : 'border-slate-300 text-slate-800'
            }`}
          >
            {snapshot.formulaBar ||
              (snapshot.activeCell && snapshot.cells?.[snapshot.activeCell]?.formula) ||
              (snapshot.activeCell && snapshot.cells?.[snapshot.activeCell]?.value) ||
              ''}
          </div>
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="relative bg-slate-100/70 min-h-[340px] flex flex-col justify-between">
        {snapshot.appClosed ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center mb-3 text-slate-700">
              <X className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">تم إغلاق نافذة برنامج Microsoft Excel بالكامل</p>
            <p className="text-xs text-slate-500 mt-1">
              عبر زر X أو «ملف &gt; إنهاء» أو الاختصار Alt + F4
            </p>
          </div>
        ) : snapshot.workbookClosed ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 text-[#107C41]">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">
              تم حفظ وإغلاق المصنف «{workbookTitle}» وبقي برنامج Excel مفتوحاً
            </p>
            <p className="text-xs text-slate-500 mt-1">
              عبر «ملف &gt; إغلاق» أو الاختصار Ctrl + W
            </p>
          </div>
        ) : (
          <>
            {/* Spreadsheet Grid */}
            {!snapshot.isPowerPoint && (
              <div className="overflow-x-auto bg-white">
                {snapshot.groupedCols && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 border-b border-slate-200 text-[11px] text-slate-700">
                    <span className="inline-flex items-center justify-center w-4 h-4 border border-slate-400 bg-white font-mono font-bold">
                      -
                    </span>
                    <span>شريط المخطط التفصيلي: اضغط (-) لإخفاء الأعمدة/الصفوف المجمّعة و(+) لإظهارها</span>
                  </div>
                )}

                <table
                  className="w-full border-collapse text-xs tabular-nums"
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  <thead>
                    <tr className="bg-slate-100">
                      <th
                        onClick={() => handleActionClick('select-all-corner')}
                        className={`w-9 border border-slate-300 bg-slate-200/80 text-slate-500 text-center cursor-pointer select-none ${
                          snapshot.highlightTarget === 'select-all-corner'
                            ? 'bg-emerald-200 ring-2 ring-[#107C41] target-highlight'
                            : ''
                        }`}
                        title="تحديد كل الخلايا (Ctrl + A)"
                      >
                        ◢
                      </th>
                      {cols.map((col) => {
                        const colHighlighted =
                          snapshot.selectedRange === `${col}:${col}` ||
                          snapshot.selectedRange === 'الورقة بالكامل (A1:XFD1048576)';
                        return (
                          <th
                            key={col}
                            className={`min-w-[82px] px-2 py-1.5 border border-slate-300 font-mono font-semibold text-center select-none ${
                              colHighlighted ? 'bg-emerald-100 text-emerald-900' : 'text-slate-700'
                            }`}
                          >
                            {col}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      if (snapshot.hiddenRow === row) return null;
                      const isFrozenRow = snapshot.frozenRow === row;
                      const rowHighlighted =
                        snapshot.selectedRange === `${row}:${row}` ||
                        snapshot.selectedRange === 'الورقة بالكامل (A1:XFD1048576)';
                      return (
                        <tr
                          key={row}
                          className={isFrozenRow ? 'border-b-2 border-b-[#0284c7]' : ''}
                        >
                          <td
                            className={`px-2 py-1.5 border border-slate-300 bg-slate-100 font-mono text-[11px] text-center select-none ${
                              rowHighlighted ? 'bg-emerald-100 text-emerald-900 font-bold' : 'text-slate-600'
                            }`}
                          >
                            {row}
                          </td>
                          {cols.map((col) => {
                            const ref = `${col}${row}`;
                            const cell: CellStyle | undefined = snapshot.cells?.[ref];
                            const isActive = snapshot.activeCell === ref;
                            const inRange = isCellInRange(col, row, snapshot.selectedRange);
                            const isTargetCell = snapshot.highlightTarget === `cell-${ref}`;

                            let borderClass = 'border border-slate-200';
                            if (cell?.border === 'red-double') {
                              borderClass = 'border-2 border-double border-red-600';
                            } else if (cell?.border === 'yellow') {
                              borderClass = 'border-2 border-amber-400';
                            } else if (cell?.border === 'green') {
                              borderClass = 'border-2 border-emerald-600';
                            } else if (cell?.border === 'thin') {
                              borderClass = 'border border-slate-500';
                            }

                            return (
                              <td
                                key={ref}
                                onClick={() => handleActionClick(`cell-${ref}`)}
                                className={`relative px-2 py-1.5 min-h-[28px] transition-colors cursor-pointer ${borderClass} ${
                                  isActive
                                    ? 'ring-2 ring-inset ring-[#107C41] bg-emerald-50/40'
                                    : inRange || cell?.selected
                                      ? 'bg-sky-50/80'
                                      : ''
                                } ${isTargetCell ? 'target-highlight ring-2 ring-[#107C41]' : ''}`}
                                style={{
                                  backgroundColor: cell?.bg || undefined,
                                  color: cell?.color || undefined,
                                }}
                                title={cell?.comment || ref}
                              >
                                {/* Comment Indicator Triangle */}
                                {cell?.comment && (
                                  <span
                                    className="absolute top-0 left-0 w-0 h-0 border-t-[7px] border-t-red-600 border-r-[7px] border-r-transparent"
                                    title={cell.comment}
                                  />
                                )}

                                <div
                                  className={`flex items-center justify-between gap-1 ${
                                    cell?.bold ? 'font-bold' : ''
                                  } ${cell?.strike ? 'line-through' : ''} ${
                                    cell?.hyperlink ? 'underline text-sky-700' : ''
                                  } ${cell?.wrapText ? 'whitespace-normal leading-tight' : 'whitespace-nowrap'} ${
                                    cell?.shrinkToFit ? 'text-[9px] tracking-tight' : 'text-xs'
                                  }`}
                                  style={{
                                    justifyContent:
                                      cell?.align === 'center'
                                        ? 'center'
                                        : cell?.align === 'left'
                                          ? 'flex-end'
                                          : 'space-between',
                                    transform: cell?.rotateDeg ? `rotate(${cell.rotateDeg}deg)` : undefined,
                                  }}
                                >
                                  <span className="flex items-center gap-1">
                                    {cell?.iconSet === 'red-down' && (
                                      <ArrowDown className="w-3.5 h-3.5 text-red-600 shrink-0" />
                                    )}
                                    {cell?.iconSet === 'green-circle' && (
                                      <Circle className="w-3 h-3 fill-emerald-600 text-emerald-600 shrink-0" />
                                    )}
                                    {cell?.iconSet === 'green-up' && (
                                      <ArrowUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    )}
                                    <span>{cell?.value || ''}</span>
                                  </span>

                                  {cell?.filterArrow && (
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-600 bg-slate-200 rounded p-0.5 shrink-0" />
                                  )}
                                </div>

                                {/* Fill Handle */}
                                {isActive && (
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleActionClick('fill-handle');
                                    }}
                                    className={`absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-[#107C41] border border-white cursor-crosshair ${
                                      snapshot.highlightTarget === 'fill-handle'
                                        ? 'ring-2 ring-amber-400 scale-125 target-highlight'
                                        : ''
                                    }`}
                                    title="مقبض التعبئة (Fill Handle)"
                                  />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Contextual Dialog / Chart / Shapes Panel */}
            {snapshot.dialog && (
              <div className="p-3 bg-slate-50 border-t border-slate-200">
                <div className="bg-white border border-slate-300 rounded-lg p-3.5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
                    <span className="text-xs font-bold text-slate-900">{snapshot.dialog.title}</span>
                    {snapshot.dialog.kind === 'protect' && <Lock className="w-4 h-4 text-[#107C41]" />}
                  </div>

                  {snapshot.dialog.chartConfig && (
                    <div className="mb-3">
                      <ChartRenderer config={snapshot.dialog.chartConfig} />
                    </div>
                  )}

                  {snapshot.dialog.shapesConfig && (
                    <div className="mb-3">
                      <ShapesRenderer config={snapshot.dialog.shapesConfig} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {snapshot.dialog.fields.map((f, i) => (
                      <div
                        key={i}
                        className={`px-3 py-2 rounded-md border text-xs ${
                          f.active
                            ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="text-[10px] text-slate-500 mb-0.5">{f.label}</div>
                        <div dir="auto">{f.value}</div>
                      </div>
                    ))}
                  </div>

                  {snapshot.dialog.note && (
                    <p className="mt-2.5 text-xs font-semibold text-[#0284c7]">{snapshot.dialog.note}</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Bottom Sheet Tabs & Keyboard Shortcut Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-slate-100 border-t border-slate-200 text-[11px]">
          <div
            className={`flex items-center gap-1 overflow-x-auto ${
              snapshot.highlightTarget === 'sheet-tabs' ? 'ring-2 ring-[#107C41] rounded px-1 target-highlight' : ''
            }`}
          >
            {sheetTabs.map((tab) => {
              const isAct = tab === activeSheet;
              return (
                <span
                  key={tab}
                  className={`px-2.5 py-0.5 rounded-t border text-[11px] whitespace-nowrap ${
                    isAct
                      ? 'bg-white text-[#107C41] font-bold border-slate-300'
                      : 'bg-slate-200/70 text-slate-600 border-transparent'
                  }`}
                >
                  {tab}
                </span>
              );
            })}
            {snapshot.printArea && (
              <span className="mr-2 text-[11px] text-sky-700 font-mono">
                ناحية الطباعة: {snapshot.printArea}
              </span>
            )}
          </div>

          {snapshot.shortcutKeys && snapshot.shortcutKeys.length > 0 && (
            <div className="flex items-center gap-1.5" dir="ltr">
              <Keyboard className="w-3.5 h-3.5 text-slate-500" />
              {snapshot.shortcutKeys.map((k, idx) => (
                <React.Fragment key={k}>
                  <kbd className="px-2 py-0.5 bg-white border border-slate-300 rounded shadow-xs font-mono text-[11px] font-bold text-slate-800">
                    {k}
                  </kbd>
                  {idx < snapshot.shortcutKeys!.length - 1 && (
                    <span className="text-slate-400 font-bold">+</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
