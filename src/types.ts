export type NavSection =
  | 'home'
  | 'chat'
  | 'email'
  | 'support'
  | 'settings';

export type SupportTab = 'faq' | 'summarizer';

export type EmailTone =
  | 'Professional'
  | 'Warm & Friendly'
  | 'Empathetic'
  | 'Concise & Direct'
  | 'Executive';

export type EmailLength = 'Short' | 'Standard' | 'Detailed';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SampleCustomerInquiry {
  id: string;
  customerName: string;
  company: string;
  email: string;
  subject: string;
  category: 'Shipping' | 'Billing' | 'Returns' | 'Account' | 'Sales';
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Review' | 'Resolved';
  receivedAt: string;
  message: string;
}

export interface FaqItem {
  id: string;
  category: 'Orders & Shipping' | 'Billing & Payments' | 'Returns & Refunds' | 'Account & Support';
  question: string;
  answer: string;
}

export interface GeneratedEmailReply {
  subject: string;
  body: string;
  keyPoints: string[];
  followUpTip: string;
}

export interface SavedEmailDraft {
  id: string;
  createdAt: string;
  senderName: string;
  tone: EmailTone;
  subject: string;
  body: string;
}

export interface MessageSummaryResult {
  headline: string;
  customerName?: string;
  companyName?: string;
  orderNumber?: string;
  summary: string;
  customerIntent: string;
  sentiment: 'Positive' | 'Neutral' | 'Concerned' | 'Frustrated';
  urgency: 'Low' | 'Medium' | 'High';
  actionItems: string[];
  suggestedNextReply?: string;
}

export interface SavedSummaryItem {
  id: string;
  createdAt: string;
  customerName: string;
  result: MessageSummaryResult;
}

export interface WorkspaceSettings {
  businessName: string;
  ownerName: string;
  supportEmail: string;
  emailSignature: string;
  defaultTone: EmailTone;
  defaultLanguage: string;
  autoScrollChat: boolean;
}
