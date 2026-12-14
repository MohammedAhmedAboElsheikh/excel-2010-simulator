import { ExcelQuestion } from '../types/excel';
import { questionsPart1 } from './questionsPart1';
import { questionsPart2 } from './questionsPart2';
import { questionsPart3 } from './questionsPart3';

export const ALL_QUESTIONS: ExcelQuestion[] = [
  ...questionsPart1,
  ...questionsPart2,
  ...questionsPart3,
].sort((a, b) => a.sortOrder - b.sortOrder);

export const CORRECTION_QUESTIONS = ALL_QUESTIONS.filter((q) => Boolean(q.pdfCorrection));
