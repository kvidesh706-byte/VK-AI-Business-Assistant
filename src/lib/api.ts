import type {
  EmailLength,
  EmailTone,
  FaqItem,
  GeneratedEmailReply,
  MessageSummaryResult,
} from '../types';

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string };

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status}). Please try again.`);
  }

  return data as T;
}

export async function sendChatMessage(payload: {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  businessName: string;
  assistantTone: string;
  language: string;
}): Promise<string> {
  const data = await postJson<{ reply: string }>('/api/chat', payload);
  return data.reply;
}

export async function generateEmailReply(payload: {
  incomingEmail: string;
  senderName: string;
  subject: string;
  tone: EmailTone;
  length: EmailLength;
  intent: string;
  businessName: string;
  signature: string;
  language: string;
}): Promise<GeneratedEmailReply> {
  return postJson<GeneratedEmailReply>('/api/email/generate', payload);
}

export async function summarizeCustomerMessage(payload: {
  message: string;
}): Promise<MessageSummaryResult> {
  return postJson<MessageSummaryResult>('/api/support/summarize', payload);
}

export async function askFaqAssistant(payload: {
  question: string;
  faqs: FaqItem[];
  businessName: string;
}): Promise<string> {
  const data = await postJson<{ answer: string }>('/api/support/faq-answer', payload);
  return data.answer;
}
