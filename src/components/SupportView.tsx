import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ChevronDown,
  FileText,
  HelpCircle,
  Loader2,
  Mail,
  RotateCcw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  FaqItem,
  MessageSummaryResult,
  SampleCustomerInquiry,
  SavedSummaryItem,
  SupportTab,
  WorkspaceSettings,
} from '../types';
import { SAMPLE_FAQS, SAMPLE_SUMMARIZER_PRESETS } from '../data/sampleData';
import { askFaqAssistant, summarizeCustomerMessage } from '../lib/api';
import { CopyButton } from './CopyButton';

interface SupportViewProps {
  activeTab: SupportTab;
  onChangeTab: (tab: SupportTab) => void;
  settings: WorkspaceSettings;
  prefillInquiry: SampleCustomerInquiry | null;
  onClearPrefill: () => void;
  savedSummaries: SavedSummaryItem[];
  onSaveSummary: (item: SavedSummaryItem) => void;
  onDeleteSummary: (id: string) => void;
  onOpenReplyWithText: (customerName: string, message: string, subject: string) => void;
}

type FaqCategoryFilter = 'All' | FaqItem['category'];

const FAQ_CATEGORIES: FaqCategoryFilter[] = [
  'All',
  'Orders & Shipping',
  'Billing & Payments',
  'Returns & Refunds',
  'Account & Support',
];

const URGENCY_TEXT: Record<MessageSummaryResult['urgency'], string> = {
  High: 'text-[#B91C1C]',
  Medium: 'text-[#B45309]',
  Low: 'text-[#15803D]',
};

const SENTIMENT_TEXT: Record<MessageSummaryResult['sentiment'], string> = {
  Positive: 'text-[#15803D]',
  Neutral: 'text-[#486581]',
  Concerned: 'text-[#B45309]',
  Frustrated: 'text-[#B91C1C]',
};

export function SupportView({
  activeTab,
  onChangeTab,
  settings,
  prefillInquiry,
  onClearPrefill,
  savedSummaries,
  onSaveSummary,
  onDeleteSummary,
  onOpenReplyWithText,
}: SupportViewProps) {
  // FAQ State
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState<FaqCategoryFilter>('All');
  const [expandedFaqId, setExpandedFaqId] = useState<string>(SAMPLE_FAQS[0].id);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAiAnswer, setFaqAiAnswer] = useState<string | null>(null);
  const [faqAiLoading, setFaqAiLoading] = useState(false);
  const [faqAiError, setFaqAiError] = useState<string | null>(null);

  // Summarizer State
  const [messageInput, setMessageInput] = useState(
    SAMPLE_SUMMARIZER_PRESETS[0].message
  );
  const [summaryResult, setSummaryResult] = useState<MessageSummaryResult | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summarizeError, setSummarizeError] = useState<string | null>(null);

  useEffect(() => {
    if (prefillInquiry) {
      onChangeTab('summarizer');
      setMessageInput(prefillInquiry.message);
      setSummaryResult(null);
      setSummarizeError(null);
      onClearPrefill();
    }
  }, [prefillInquiry, onChangeTab, onClearPrefill]);

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    return SAMPLE_FAQS.filter((item) => {
      const matchesCat = faqCategory === 'All' || item.category === faqCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [faqCategory, faqSearch]);

  const handleAskFaq = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = faqQuestion.trim();
    if (!trimmed || faqAiLoading) return;

    setFaqAiLoading(true);
    setFaqAiError(null);
    setFaqAiAnswer(null);

    try {
      const answer = await askFaqAssistant({
        question: trimmed,
        faqs: SAMPLE_FAQS,
        businessName: settings.businessName,
      });
      setFaqAiAnswer(answer);
    } catch (err) {
      setFaqAiError(
        err instanceof Error
          ? err.message
          : 'Unable to answer your question right now.'
      );
    } finally {
      setFaqAiLoading(false);
    }
  };

  const handleSummarize = async () => {
    const trimmed = messageInput.trim();
    if (!trimmed || isSummarizing) return;

    setIsSummarizing(true);
    setSummarizeError(null);

    try {
      const result = await summarizeCustomerMessage({
        message: trimmed,
      });
      setSummaryResult(result);
      onSaveSummary({
        id: `sum-${Date.now()}`,
        createdAt: new Date().toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        customerName: result.customerName || 'Not provided',
        result,
      });
    } catch (err) {
      setSummarizeError(
        err instanceof Error
          ? err.message
          : 'Unable to summarize this message right now.'
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  const extractedCustomer = summaryResult?.customerName?.trim() || 'Not provided';
  const extractedCompany = summaryResult?.companyName?.trim() || 'Not provided';
  const extractedOrder = summaryResult?.orderNumber?.trim() || 'Not provided';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0B1E3D]">
            Customer Support
          </h2>
          <p className="text-[15px] text-[#486581]">
            Search company FAQs or summarize lengthy customer messages into clear next steps.
          </p>
        </div>

        {/* Segmented Tab Switcher */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#E7EFF7] rounded-xl self-start sm:self-auto"
          role="tablist"
          aria-label="Customer support tools"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'faq'}
            onClick={() => onChangeTab('faq')}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'faq'
                ? 'bg-white text-[#0B1E3D] shadow-xs'
                : 'text-[#486581] hover:text-[#0B1E3D]'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <span>Support FAQs</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'summarizer'}
            onClick={() => onChangeTab('summarizer')}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'summarizer'
                ? 'bg-white text-[#0B1E3D] shadow-xs'
                : 'text-[#486581] hover:text-[#0B1E3D]'
            }`}
          >
            <FileText className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <span>Message Summarizer</span>
          </button>
        </div>
      </div>

      {activeTab === 'faq' ? (
        <div className="space-y-6">
          {/* Ask FAQ Assistant */}
          <section className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="font-display text-[17px] font-semibold text-[#0B1E3D]">
                Ask the FAQ Assistant
              </h3>
              <p className="text-[13.5px] text-[#627D98] mt-0.5">
                Get an instant policy-grounded answer based on the sample support knowledge base below.
              </p>
            </div>

            <form onSubmit={handleAskFaq} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                placeholder="e.g. How fast are express orders delivered and refunded?"
                aria-label="Ask a customer support question"
                className="flex-1 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] placeholder:text-[#829AB1] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              />
              <button
                type="submit"
                disabled={!faqQuestion.trim() || faqAiLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed text-white text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {faqAiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Get Answer</span>
                  </>
                )}
              </button>
            </form>

            {faqAiError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[13px]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p>{faqAiError}</p>
              </div>
            )}

            {faqAiAnswer && (
              <div className="p-4 rounded-lg bg-[#F0F8FF] border border-[#BAE6FD] space-y-3">
                <p className="text-[14px] leading-relaxed text-[#0B1E3D] whitespace-pre-wrap">
                  {faqAiAnswer}
                </p>
                <div className="flex items-center justify-end">
                  <CopyButton text={faqAiAnswer} label="Copy Answer" />
                </div>
              </div>
            )}
          </section>

          {/* Search & Category Filter */}
          <section className="bg-white border border-[#D6E2EF] rounded-xl overflow-hidden">
            <div className="p-5 border-b border-[#E2EAF3] space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <h3 className="font-display text-[17px] font-semibold text-[#0B1E3D]">
                  Frequently Asked Questions
                </h3>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#627D98] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    placeholder="Filter FAQ articles"
                    aria-label="Filter FAQ articles"
                    className="w-full md:w-64 pl-9 pr-3 py-2 min-h-[40px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[13.5px] text-[#102A43] placeholder:text-[#829AB1] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2" role="group" aria-label="FAQ categories">
                {FAQ_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setFaqCategory(category)}
                    className={`px-3 py-1.5 min-h-[34px] rounded-lg text-[12.5px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                      faqCategory === category
                        ? 'bg-[#0B1E3D] border-[#0B1E3D] text-white'
                        : 'bg-[#F8FAFD] border-[#D6E2EF] text-[#486581] hover:bg-[#EAF1F8] hover:text-[#0B1E3D]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {filteredFaqs.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-[15px] font-medium text-[#102A43]">
                  No FAQs match your filter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFaqSearch('');
                    setFaqCategory('All');
                  }}
                  className="mt-3 px-4 py-2 min-h-[40px] rounded-lg border border-[#D6E2EF] text-[13px] font-medium text-[#0B1E3D] hover:bg-[#EAF1F8] cursor-pointer"
                >
                  Show All FAQs
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#EAF0F6]">
                {filteredFaqs.map((faq) => {
                  const isOpen = expandedFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setExpandedFaqId(isOpen ? '' : faq.id)}
                        aria-expanded={isOpen}
                        className="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-[#F7FAFE] transition-colors cursor-pointer"
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="text-[12px] font-medium text-[#0284C7]">
                            {faq.category}
                          </p>
                          <p className="text-[15px] font-medium text-[#0B1E3D] leading-snug">
                            {faq.question}
                          </p>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-[#627D98] shrink-0 mt-1 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#0284C7]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 space-y-3 bg-[#FBFDFF]">
                          <p className="text-[14.5px] leading-relaxed text-[#334E68] max-w-3xl">
                            {faq.answer}
                          </p>
                          <div>
                            <CopyButton text={faq.answer} label="Copy Answer" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Two-Column Message Summarizer */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <section className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 space-y-5">
              <div>
                <p className="text-[12.5px] font-medium text-[#486581] mb-2">
                  Try a sample message
                </p>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_SUMMARIZER_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setMessageInput(preset.message);
                        setSummaryResult(null);
                        setSummarizeError(null);
                      }}
                      className={`px-3 py-1.5 min-h-[34px] rounded-lg text-[12.5px] font-medium border transition-colors cursor-pointer ${
                        messageInput === preset.message
                          ? 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0B1E3D]'
                          : 'bg-[#F8FAFD] border-[#D6E2EF] text-[#486581] hover:bg-[#EAF1F8] hover:text-[#0B1E3D]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <label
                    htmlFor="sum-message"
                    className="block text-[13px] font-medium text-[#102A43]"
                  >
                    Original Customer Message
                  </label>
                  {messageInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setMessageInput('');
                        setSummaryResult(null);
                        setSummarizeError(null);
                      }}
                      className="text-[12.5px] font-medium text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  id="sum-message"
                  rows={10}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Paste the exact customer email, chat log, or support ticket message..."
                  className="w-full px-3.5 py-3 rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] leading-relaxed text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors resize-y"
                />
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#627D98]">
                  <span>Only facts from this message are used</span>
                  <span className="tabular-nums">{messageInput.length} characters</span>
                </div>
              </div>

              {summarizeError && (
                <div
                  role="alert"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[13px]"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{summarizeError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSummarize()}
                    disabled={!messageInput.trim() || isSummarizing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 self-end sm:self-auto cursor-pointer disabled:opacity-60"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleSummarize()}
                disabled={!messageInput.trim() || isSummarizing}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg bg-[#0B1E3D] hover:bg-[#122D57] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                {isSummarizing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Summarizing message...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
                    <span>Summarize Message</span>
                  </>
                )}
              </button>
            </section>

            {/* Summary Output */}
            <section className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 min-h-[420px] flex flex-col">
              <div className="border-b border-[#E2EAF3] pb-4 mb-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-[17px] font-semibold text-[#0B1E3D]">
                    Message Summary
                  </h3>
                  <p className="text-[12.5px] text-[#627D98]">
                    Grounded in the original message · Missing details show Not provided
                  </p>
                </div>

                {summaryResult && (
                  <CopyButton
                    text={`${summaryResult.headline}\n\nCustomer: ${extractedCustomer}\nCompany: ${extractedCompany}\nOrder Number: ${extractedOrder}\nIntent: ${summaryResult.customerIntent}\nSentiment: ${summaryResult.sentiment}\nUrgency: ${summaryResult.urgency}\n\nSummary:\n${summaryResult.summary}\n\nAction items:\n${summaryResult.actionItems.map((item) => `- ${item}`).join('\n')}`}
                    label="Copy Summary"
                  />
                )}
              </div>

              {!summaryResult && !isSummarizing && (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-12 h-12 rounded-xl bg-[#EAF1F8] text-[#0284C7] flex items-center justify-center mb-4">
                    <FileText className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="text-[15px] font-medium text-[#102A43]">
                    No summary yet
                  </p>
                  <p className="text-[13.5px] text-[#627D98] mt-1 max-w-xs">
                    Paste a customer message on the left and click Summarize Message.
                  </p>
                </div>
              )}

              {isSummarizing && (
                <div className="flex-1 flex flex-col items-center justify-center py-16 text-[#486581] gap-3">
                  <Loader2 className="w-6 h-6 text-[#0284C7] animate-spin" aria-hidden="true" />
                  <p className="text-[14px]">Extracting stated facts and action items...</p>
                </div>
              )}

              {summaryResult && !isSummarizing && (
                <div className="space-y-5 flex-1">
                  <div>
                    <h4 className="font-display text-[19px] font-semibold text-[#0B1E3D] leading-snug">
                      {summaryResult.headline}
                    </h4>
                    <p className="mt-1.5 text-[13px] text-[#486581] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>
                        Intent:{' '}
                        <strong className="text-[#0B1E3D] font-medium">
                          {summaryResult.customerIntent}
                        </strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Sentiment:{' '}
                        <strong className={`font-medium ${SENTIMENT_TEXT[summaryResult.sentiment]}`}>
                          {summaryResult.sentiment}
                        </strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Urgency:{' '}
                        <strong className={`font-medium ${URGENCY_TEXT[summaryResult.urgency]}`}>
                          {summaryResult.urgency}
                        </strong>
                      </span>
                    </p>
                  </div>

                  {/* Extracted Details Grid */}
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-lg bg-[#F7FAFD] border border-[#E2EAF3]">
                    <div className="min-w-0">
                      <dt className="text-[11.5px] font-medium text-[#627D98]">Customer</dt>
                      <dd
                        className={`mt-0.5 text-[13.5px] truncate ${
                          extractedCustomer === 'Not provided'
                            ? 'text-[#627D98] italic'
                            : 'text-[#0B1E3D] font-medium'
                        }`}
                      >
                        {extractedCustomer}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11.5px] font-medium text-[#627D98]">Company</dt>
                      <dd
                        className={`mt-0.5 text-[13.5px] truncate ${
                          extractedCompany === 'Not provided'
                            ? 'text-[#627D98] italic'
                            : 'text-[#0B1E3D] font-medium'
                        }`}
                      >
                        {extractedCompany}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[11.5px] font-medium text-[#627D98]">Order Number</dt>
                      <dd
                        className={`mt-0.5 text-[13.5px] truncate tabular-nums ${
                          extractedOrder === 'Not provided'
                            ? 'text-[#627D98] italic'
                            : 'text-[#0B1E3D] font-mono font-medium'
                        }`}
                      >
                        {extractedOrder}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-[14.5px] leading-relaxed text-[#243B53]">
                    {summaryResult.summary}
                  </p>

                  <div className="pt-4 border-t border-[#E2EAF3] space-y-2">
                    <p className="text-[13px] font-semibold text-[#0B1E3D]">
                      Action items
                    </p>
                    <ul className="space-y-1.5 text-[14px] text-[#334E68] list-disc pl-5">
                      {summaryResult.actionItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F0F8FF] space-y-3">
                    <p className="text-[12.5px] font-semibold text-[#0B1E3D]">
                      Suggested quick acknowledgement
                    </p>
                    {summaryResult.suggestedNextReply?.trim() ? (
                      <p className="text-[14px] leading-relaxed text-[#102A43]">
                        {summaryResult.suggestedNextReply}
                      </p>
                    ) : (
                      <p className="text-[13.5px] text-[#627D98] italic">
                        Not provided. Use Email Assistant to generate a tailored reply.
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {summaryResult.suggestedNextReply?.trim() && (
                        <CopyButton
                          text={summaryResult.suggestedNextReply}
                          label="Copy Reply"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onOpenReplyWithText(
                            extractedCustomer === 'Not provided' ? '' : extractedCustomer,
                            messageInput,
                            summaryResult.headline
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#0B1E3D] hover:bg-[#122D57] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
                        <span>Expand in Email Assistant</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Saved Summaries History */}
          {savedSummaries.length > 0 && (
            <section className="bg-white border border-[#D6E2EF] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E2EAF3]">
                <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D]">
                  Recent Summaries ({savedSummaries.length})
                </h3>
              </div>
              <div className="divide-y divide-[#EAF0F6]">
                {savedSummaries.map((item) => (
                  <div
                    key={item.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#0B1E3D] truncate">
                        {item.result.headline}
                      </p>
                      <p className="text-[12.5px] text-[#627D98]">
                        {item.result.customerName || item.customerName || 'Not provided'} ·{' '}
                        {item.result.urgency} urgency · {item.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSummaryResult(item.result);
                        }}
                        className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[12.5px] font-medium text-[#0B1E3D] transition-colors cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSummary(item.id)}
                        aria-label={`Delete summary ${item.result.headline}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#D6E2EF] text-[#627D98] hover:text-[#B91C1C] hover:border-[#FECACA] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
