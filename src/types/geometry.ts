export type PageRoute =
  | 'cover'
  | 'dashboard'
  | 'modul-materi'
  | 'koordinat-transformasi'
  | 'bangun-datar'
  | 'bangun-ruang-3d'
  | 'translasi'
  | 'refleksi'
  | 'rotasi'
  | 'dilatasi'
  | 'playground'
  | 'kalkulator'
  | 'eksperimen'
  | 'modul-ajar'
  | 'latihan-soal'
  | 'kuis'
  | 'tantangan'
  | 'evaluasi'
  | 'progres'
  | 'profil';

export type TransformType = 'translasi' | 'refleksi' | 'rotasi' | 'dilatasi';

export type ShapeKind = 'titik' | 'garis' | 'segitiga' | 'persegi' | 'poligon';

export type CustomShapeKind =
  | 'segitiga'
  | 'persegi'
  | 'persegi-panjang'
  | 'jajar-genjang'
  | 'trapesium'
  | 'layang-layang'
  | 'poligon-bebas';

export interface SharedShapeData {
  name: string;
  kind: CustomShapeKind;
  points: Point2D[];
  fromBuilder?: boolean;
}

export type ThemeMode = 'light' | 'dark';

export type ReflectionAxis =
  | 'x-axis'
  | 'y-axis'
  | 'y-eq-x'
  | 'y-eq-neg-x'
  | 'origin'
  | 'x-eq-h'
  | 'y-eq-k';

export interface Point2D {
  x: number;
  y: number;
  label?: string;
}

export interface TransformParams {
  type: TransformType;
  // Translasi
  dx?: number;
  dy?: number;
  // Refleksi
  axis?: ReflectionAxis;
  h?: number;
  kLine?: number;
  // Rotasi
  angleDeg?: number;
  cx?: number;
  cy?: number;
  // Dilatasi
  scale?: number;
}

export interface TransformStepResult {
  original: Point2D;
  transformed: Point2D;
  formulaText: string;
  matrixText: string;
  steps: string[];
}

export interface PracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface ExampleProblem {
  id: string;
  title: string;
  contextLabel: string;
  problem: string;
  steps: string[];
  finalAnswer: string;
}

export interface FormulaItem {
  name: string;
  algebraic: string;
  matrix: string;
  note?: string;
}

export interface MaterialModule {
  id: TransformType;
  number: string;
  title: string;
  subtitle: string;
  stemContextTitle: string;
  stemContextBody: string;
  definition: string;
  deepLearningQuestion: string;
  deepLearningInsight: string;
  properties: string[];
  formulas: FormulaItem[];
  examples: ExampleProblem[];
  practices: PracticeQuestion[];
}

export interface GeoGebraSlot {
  id: TransformType;
  title: string;
  topicLabel: string;
  description: string;
  sampleEmbedUrl: string;
  customInput: string;
  resolvedEmbedUrl: string;
  stemSteps: string[];
}

export interface DesignShape {
  id: string;
  name: string;
  points: Point2D[];
  color: string;
  history: string[];
}

export interface QuizQuestion {
  id: string;
  topic: TransformType;
  stemTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReflectionEntry {
  id: string;
  studentName: string;
  studentClass: string;
  createdAt: string;
  ratings: Record<TransformType, number>;
  understanding: string;
  experience: string;
  difficulty: string;
  nextPlan: string;
}

export interface StudentProfile {
  name: string;
  nickname?: string;
  studentClass: string;
  gradeClass?: string;
  major?: string;
  school: string;
  learningGoal: string;
  bio?: string;
  avatarUrl?: string;
}

export interface SavedExperiment {
  id: string;
  title: string;
  route: PageRoute;
  summary: string;
  savedAt: string;
  points?: Point2D[];
  transformParams?: TransformParams;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  topic?: TransformType;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export interface GamificationCelebrationEvent {
  nonce: number;
  xpGained: number;
  reason: string;
  unlockedBadge?: BadgeDefinition;
  levelUpTitle?: string;
}

export interface TargetZoneOverlay {
  points: Point2D[];
  label?: string;
  matched?: boolean;
}

export interface CanvasMeasurementReadout {
  mode: 'none' | 'ruler' | 'protractor';
  items: {
    id: string;
    label: string;
    value: string;
  }[];
}
