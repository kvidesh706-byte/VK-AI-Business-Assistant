import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { EmailTone, WorkspaceSettings } from '../types';
import { DEFAULT_SETTINGS } from '../data/sampleData';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  onSaveSettings: (next: WorkspaceSettings) => void;
  onResetWorkspaceData: () => void;
  counts: {
    chatMessages: number;
    savedDrafts: number;
    savedSummaries: number;
  };
}

const TONE_OPTIONS: EmailTone[] = [
  'Professional',
  'Warm & Friendly',
  'Empathetic',
  'Concise & Direct',
  'Executive',
];

const LANGUAGE_OPTIONS = [
  'English',
  'Hindi',
  'Spanish',
  'French',
  'German',
];

export function SettingsView({
  settings,
  onSaveSettings,
  onResetWorkspaceData,
  counts,
}: SettingsViewProps) {
  const [form, setForm] = useState<WorkspaceSettings>(settings);
  const [savedBanner, setSavedBanner] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedBanner, setClearedBanner] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      businessName: form.businessName.trim() || DEFAULT_SETTINGS.businessName,
      ownerName: form.ownerName.trim() || DEFAULT_SETTINGS.ownerName,
      supportEmail: form.supportEmail.trim() || DEFAULT_SETTINGS.supportEmail,
      emailSignature: form.emailSignature.trim() || DEFAULT_SETTINGS.emailSignature,
    });
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2400);
  };

  const handleRestoreDefaults = () => {
    setForm(DEFAULT_SETTINGS);
    onSaveSettings(DEFAULT_SETTINGS);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2400);
  };

  const handleConfirmResetData = () => {
    onResetWorkspaceData();
    setConfirmClear(false);
    setClearedBanner(true);
    window.setTimeout(() => setClearedBanner(false), 2600);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="space-y-1.5">
        <h2 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0B1E3D]">
          Settings
        </h2>
        <p className="text-[15px] text-[#486581]">
          Customize your business profile, assistant tone, and default email signature.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div className="space-y-4">
          <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D] pb-2 border-b border-[#E2EAF3]">
            Business Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-business"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Business Name
              </label>
              <input
                id="set-business"
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="set-owner"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Your Name
              </label>
              <input
                id="set-owner"
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="set-email"
              className="block text-[13px] font-medium text-[#102A43] mb-1.5"
            >
              Support Email Address
            </label>
            <input
              id="set-email"
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="set-signature"
              className="block text-[13px] font-medium text-[#102A43] mb-1.5"
            >
              Default Email Signature
            </label>
            <textarea
              id="set-signature"
              rows={3}
              value={form.emailSignature}
              onChange={(e) => setForm({ ...form, emailSignature: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] leading-relaxed text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D] pb-2 border-b border-[#E2EAF3]">
            Assistant Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-tone"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Default Reply Tone
              </label>
              <select
                id="set-tone"
                value={form.defaultTone}
                onChange={(e) =>
                  setForm({ ...form, defaultTone: e.target.value as EmailTone })
                }
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              >
                {TONE_OPTIONS.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="set-lang"
                className="block text-[13px] font-medium text-[#102A43] mb-1.5"
              >
                Preferred Language
              </label>
              <select
                id="set-lang"
                value={form.defaultLanguage}
                onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value })}
                className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFD] text-[14px] text-[#102A43] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <div>
              <p className="text-[14px] font-medium text-[#102A43]">
                Auto-scroll chat responses
              </p>
              <p className="text-[12.5px] text-[#627D98]">
                Automatically scroll to the newest message during AI conversations.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.autoScrollChat}
              onChange={(e) =>
                setForm({ ...form, autoScrollChat: e.target.checked })
              }
              className="w-5 h-5 accent-[#0284C7] rounded cursor-pointer shrink-0"
            />
          </label>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2EAF3]">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[13.5px] font-medium text-[#486581] hover:text-[#0B1E3D] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restore Defaults</span>
          </button>

          <div className="flex items-center gap-3">
            {savedBanner && (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#15803D]">
                <Check className="w-4 h-4" aria-hidden="true" />
                Saved
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B1E3D] hover:bg-[#122D57] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#7DD3FC]" aria-hidden="true" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      </form>

      {/* Local Sample Data Controls */}
      <section className="bg-white border border-[#D6E2EF] rounded-xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D]">
            Local Workspace Data
          </h3>
          <p className="text-[13.5px] text-[#627D98] mt-1 tabular-nums">
            Stored on this device only: {counts.chatMessages} chat messages ·{' '}
            {counts.savedDrafts} email drafts · {counts.savedSummaries} summaries
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[13.5px] font-medium text-[#991B1B] transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Reset Saved History</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[13.5px] text-[#991B1B] font-medium">
                Clear all saved chats, drafts, and summaries?
              </span>
              <button
                type="button"
                onClick={handleConfirmResetData}
                className="px-4 py-2 min-h-[38px] rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[13px] font-medium transition-colors cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 min-h-[38px] rounded-lg border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[#102A43] text-[13px] font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {clearedBanner && (
            <span className="text-[13px] font-medium text-[#15803D]">
              Workspace history cleared.
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
