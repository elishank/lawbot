export interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export interface LegalAnalysis {
  caseName: string;
  citation: string;
  court: string;
  date: string;
  parties: string;
  facts: string;
  issues: string[];
  decision: string;
  reasoning: string;
  ruleOfLaw: string;
  significance: string;
  citations: string[];
}

export interface ChatSession {
  id: string;
  messages: Message[];
  currentCase?: LegalAnalysis;
}
