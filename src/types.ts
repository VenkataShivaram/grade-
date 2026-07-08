export interface Student {
  id: string;
  rollNumber: string;
  name: string;
  marks: number;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

export type SortField = 'rollNumber' | 'name' | 'marks';
export type SortDirection = 'asc' | 'desc' | null;

export interface TheoryQuestion {
  question: string;
  difficulty: string;
  countermeasure: string;
}
