import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  Loader2,
  Mail,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  EmailLength,
  EmailTone,
  GeneratedEmailReply,
  SampleCustomerInquiry,
  SavedEmailDraft,
  WorkspaceSettings,
} from '../types';
import { SAMPLE_INQUIRIES } from '../data/sampleData';
import { generateEmailReply } from '../lib/api';
import { CopyButton } from './CopyButton';

interface EmailAssistantViewProps {
  settings: WorkspaceSettings;
  prefillInquiry: SampleCustomerInquiry | null;
  onClearPrefill: () => void;
  savedDrafts: SavedEmailDraft[];
  onSaveDraft: (draft: SavedEmailDraft) => void;
  onDeleteDraft: (id: string) => void;
}

const TONE_OPTIONS: EmailTone[] = [
  'Professional',
  'Warm & Friendly',
  'Empathetic',
  'Concise & Direct',
  'Executive',
];

const LENGTH_OPTIONS: EmailLength[] = ['Short', 'Standard', 'Detailed'];

export function EmailAssistantView({
  settings,
  prefillInquiry,
  onClearPrefill,
  savedDrafts,
  onSaveDraft,
  onDeleteDraft,
}: EmailAssistantViewProps) {
  const [senderName, setSenderName] = useState(SAMPLE_INQUIRIES[0].customerName);
  const [subject, setSubject] = useState(SAMPLE_INQUIRIES[0].subject);
  const [incomingEmail, setIncomingEmail] = useState(SAMPLE_INQUIRIES[0].message);
  const [tone, setTone] = useState<EmailTone>(settings.defaultTone);
  const [length, setLength] = useState<EmailLength>('Standard');
  const [intent, setIntent] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedEmailReply | null>(null);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setTone(settings.defaultTone);
  }, [settings.defaultTone]);

  useEffect(() => {
    if (prefillInquiry) {
      setSenderName(prefillInquiry.customerName);
      setSubject(prefillInquiry.subject);
      setIncomingEmail(prefillInquiry.message);
      setResult(null);
      setError(null);
      setSavedNotice(false);
      onClearPrefill();
    }
  }, [prefillInquiry, onClearPrefill]);

  const handleLoadSample = (inquiry: SampleCustomerInquiry) => {
    setSenderName(inquiry.customerName);
    setSubject(inquiry.subject);
    setIncomingEmail(inquiry.message);
    setResult(null);
    setError(null);
    setSavedNotice(false);
  };

  const handleGenerate = async () => {
    if (!incomingEmail.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    setSavedNotice(false);

    try {
      const generated = await generateEmailReply({
        incomingEmail,
        senderName,
        subject,
        tone,
        length,
        intent,
        businessName: settings.businessName,
        signature: settings.emailSignature,
        language: settings.defaultLanguage,
      });
      setResult(generated);
      setDraftSubject(generated.subject);
      setDraftBody(generated.body);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate an email reply right now.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurrentDraft = () => {
    if (!draftBody.trim()) return;
    const newDraft: SavedEmailDraft = {
      id: `draft-${Date.now()}`,
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      senderName: senderName.trim() || 'Customer',
      tone,
      subject: draftSubject.trim() || subject.trim() || 'Email Reply',
      body: draftBody,
    };
    onSaveDraft(newDraft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleRestoreDraft = (draft: SavedEmailDraft) => {
    setSenderName(draft.senderName);
    setTone(draft.tone);
    setDraftSubject(draft.subject);
    setDraftBody(draft.body);
    setResult({
      subject: draft.subject,
      body: draft.body,
      keyPoints: [],
      followUpTip: '',
    });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1.5">
        <h2 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0B1E3D]">
          Email Assistant
        </h2>
        <p className="text-[15px] text-[#486581]">
          Paste a customer message or pick a sample inquiry to generate a clear, ready-to-send reply.
        </p>
      </div>

      {/* Main Two-Column Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Input Form */}
        <section className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-[12.5px] font-medium text-[#486581] mb-2">
              Load sample email
            </p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_INQUIRIES.slice(0, 3).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  className={`px-3 py-1.5 min-h-[34px] rounded-lg text-[12.5px] font-medium border transition-colors cursor-pointer ${
                    subject === sample.subject && senderName === sample.customerName
                      ? 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0B1E3D]'
                      : 'bg-[#F8FAFD] border-[#D6E2EF] text-[#486581] hover:bg-[#EAF1F8] hover:text-[#0B1E3D]'
                  }`}
                >
                  {sample.category}: {sample.customerName.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="email-sender"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Customer Name
              </label>
              <input
                id="email-sender"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="email-tone"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Reply Tone
              </label>
              <select
                id="email-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value as EmailTone)}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              >
                {TONE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="email-subject"
              className="block text-[13px] font-medium text-[#102A43] mb-1.5"
            >
              Original Subject
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject line from customer email"
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="email-incoming"
              className="block text-[13px] font-medium text-[#102A43] mb-1.5"
            >
              Incoming Customer Email
            </label>
            <textarea
              id="email-incoming"
              rows={7}
              value={incomingEmail}
              onChange={(e) => setIncomingEmail(e.target.value)}
              placeholder="Paste the customer email you want to reply to..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] leading-relaxed text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <span className="block text-[13px] font-medium text-[#102A43] mb-1.5">
                Response Length
              </span>
              <div className="flex items-center gap-1 p-1 bg-[#EEF3F8] rounded-lg">
                {LENGTH_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLength(opt)}
                    className={`flex-1 py-1.5 min-h-[34px] text-[12.5px] font-medium rounded-md transition-colors cursor-pointer ${
                      length === opt
                        ? 'bg-white text-[#0B1E3D] shadow-xs'
                        : 'text-[#486581] hover:text-[#0B1E3D]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="email-intent"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Optional Goal
              </label>
              <input
                id="email-intent"
                type="text"
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                placeholder="e.g. Offer express shipping"
                className="w-full px-3.5 py-2 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[13px]"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p>{error}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={!incomingEmail.trim() || isGenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 self-end sm:self-auto cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={!incomingEmail.trim() || isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-lg bg-[#0B1E3D] hover:bg-[#122D57] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed text-white text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Generating reply...</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
                <span>Generate Email Reply</span>
              </>
            )}
          </button>
        </section>

        {/* Right: Generated Draft */}
        <section className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 space-y-5 min-h-[420px] flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EAF3] pb-4">
            <div>
              <h3 className="font-display text-[17px] font-semibold text-[#0B1E3D]">
                Generated Reply
              </h3>
              <p className="text-[12.5px] text-[#627D98]">
                {result ? `${tone} · ${length} · Editable before sending` : 'Your draft will appear here'}
              </p>
            </div>

            {result && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveCurrentDraft}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#D6E2EF] bg-[#F0F8FF] text-[#0B1E3D] hover:bg-[#E0F2FE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookmarkCheck className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                  <span>{savedNotice ? 'Saved' : 'Save Draft'}</span>
                </button>
                <CopyButton
                  text={`Subject: ${draftSubject}\n\n${draftBody}`}
                  label="Copy All"
                />
              </div>
            )}
          </div>

          {!result && !isGenerating && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-12 h-12 rounded-xl bg-[#EAF1F8] text-[#0284C7] flex items-center justify-center mb-4">
                <Mail className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="text-[15px] font-medium text-[#102A43]">
                Ready to draft your response
              </p>
              <p className="text-[13.5px] text-[#627D98] mt-1 max-w-xs">
                Review the incoming email on the left and select Generate Email Reply.
              </p>
            </div>
          )}

          {isGenerating && (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-[#486581] gap-3">
              <Loader2 className="w-6 h-6 text-[#0284C7] animate-spin" aria-hidden="true" />
              <p className="text-[14px]">Writing tailored email reply...</p>
            </div>
          )}

          {result && !isGenerating && (
            <div className="space-y-4 flex-1">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="draft-subject"
                    className="text-[13px] font-medium text-[#102A43]"
                  >
                    Subject Line
                  </label>
                  <CopyButton
                    text={draftSubject}
                    label="Copy"
                    className="!py-1 !px-2 !text-[11.5px]"
                  />
                </div>
                <input
                  id="draft-subject"
                  type="text"
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] font-medium text-[#0B1E3D] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="draft-body"
                    className="text-[13px] font-medium text-[#102A43]"
                  >
                    Email Body
                  </label>
                  <CopyButton
                    text={draftBody}
                    label="Copy Body"
                    className="!py-1 !px-2 !text-[11.5px]"
                  />
                </div>
                <textarea
                  id="draft-body"
                  rows={10}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] leading-relaxed text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors resize-y"
                />
              </div>

              {result.keyPoints.length > 0 && (
                <div className="pt-3 border-t border-[#E2EAF3] space-y-2">
                  <p className="text-[13px] font-semibold text-[#0B1E3D]">
                    Key points covered
                  </p>
                  <ul className="space-y-1 text-[13.5px] text-[#486581] list-disc pl-5">
                    {result.keyPoints.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.followUpTip && (
                <div className="p-3.5 rounded-lg bg-[#F0F8FF] text-[13px] text-[#102A43]">
                  <span className="font-semibold text-[#0B1E3D]">Follow-up note: </span>
                  {result.followUpTip}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Saved Drafts */}
      {savedDrafts.length > 0 && (
        <section className="bg-white border border-[#D6E2EF] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2EAF3]">
            <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D]">
              Saved Email Drafts ({savedDrafts.length})
            </h3>
          </div>
          <div className="divide-y divide-[#EAF0F6]">
            {savedDrafts.map((draft) => (
              <div
                key={draft.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#0B1E3D] truncate">
                    {draft.subject}
                  </p>
                  <p className="text-[12.5px] text-[#627D98]">
                    {draft.senderName} · {draft.tone} · {draft.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRestoreDraft(draft)}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[12.5px] font-medium text-[#0B1E3D] transition-colors cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(draft.id)}
                    aria-label={`Delete draft ${draft.subject}`}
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
  );
}
