export type LessonSection = {
  title: string;
  body: string[];
  codeExample?: {
    language: string;
    code: string;
  };
};

export type ChecklistItem = {
  id: string;
  text: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
};

export type LessonContent = {
  slug: string;
  mentalModel: string;
  sections: LessonSection[];
  commonMistakes?: string[];
  bestPractices?: string[];
  whenToUse?: string[];
  whenToAvoid?: string[];
  exercise?: {
    prompt: string;
    correction: string[];
  };
  quiz?: QuizQuestion[];
  checklist: ChecklistItem[];
  resources?: string[];
};
