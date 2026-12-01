export type MessageSender = 'user' | 'assistant';

export interface ChatSource {
  title: string;
  category: string;
  url?: string;
}

export interface ChatResponse {
  message: string;
  sources?: ChatSource[];
  needsHumanHandover?: boolean;
  /** The assistant could not really answer from the knowledge base (used to count misses). */
  unanswered?: boolean;
  /** This reply asked whether the visitor would like to talk to the team. */
  offeredTeam?: boolean;
  /** A related question the visitor can ask next (shown as a button; "yes" also asks it). */
  followUp?: string;
}

export interface Message {
  id: string;
  sender: MessageSender;
  content: string;
  timestamp: string;
  sources?: ChatSource[];
  needsHumanHandover?: boolean;
  followUp?: string;
}

export interface SuggestedQuestion {
  id: string;
  question: string;
  category?: string;
}

export interface LeadFormData {
  fullName: string;
  businessEmail: string;
  companyName: string;
  topic: string;
}

export interface LeadFormErrors {
  fullName?: string;
  businessEmail?: string;
  companyName?: string;
}

/** One earlier turn of the conversation, sent so follow-up questions have context. */
export interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatService {
  sendMessage(
    message: string,
    conversationId: string,
    history?: ChatHistoryTurn[],
    misses?: number,
    shownFollowUps?: string[]
  ): Promise<ChatResponse>;
}

