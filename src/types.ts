export interface Formula {
  id: string;
  category: string;
  name: string;
  formula: string;
  description?: string;
  imageUrl?: string;
}

export interface ChapterStatus {
  id: string;
  name: string;
  ticks: 0 | 1 | 2 | 3; // 0: None, 1: Single, 2: Double, 3: Triple
}

export const DEFAULT_FORMULAS: Formula[] = [];

export const NDA_CHAPTERS: string[] = [
  "Sets, Relations and Functions",
  "Complex Numbers",
  "Quadratic Equations",
  "Sequences and Series",
  "Logarithms",
  "Matrices",
  "Determinants",
  "Trigonometrical Ratios and Identities",
  "Inverse Trigonometric Functions",
  "Height and Distance",
  "Properties of Triangles",
  "Coordinate Geometry (Straight Lines)",
  "Circles",
  "Conic Sections",
  "Three Dimensional Geometry",
  "Limits, Continuity and Differentiability",
  "Differentiation",
  "Applications of Derivatives",
  "Indefinite Integrals",
  "Definite Integrals",
  "Area Under Curves",
  "Differential Equations",
  "Vector Algebra",
  "Statistics",
  "Probability",
  "Binary Numbers",
  "Permutations and Combinations",
  "Binomial Theorem"
];
