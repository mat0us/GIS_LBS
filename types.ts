
export interface Company {
  id: string;
  name: string;
  domain: string;
  industry: string;
  description: string;
}

export interface EvaluationResult {
  score: number;
  feedback: string;
  expertSuggestions: string[];
  keyTechnologies: string[];
}

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  EVALUATING = 'EVALUATING',
  RESULT = 'RESULT',
  FINISHED = 'FINISHED'
}
