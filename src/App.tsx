import { useCallback, useEffect, useState } from 'react';
import type {
  ChatMessage,
  NavSection,
  SampleCustomerInquiry,
  SavedEmailDraft,
  SavedSummaryItem,
  SupportTab,
  WorkspaceSettings,
} from './types';
import {
  DEFAULT_SETTINGS,
  INITIAL_CHAT_MESSAGES,
  SAMPLE_INQUIRIES,
} from './data/sampleData';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { EmailAssistantView } from './components/EmailAssistantView';
import { SupportView } from './components/SupportView';
import { SettingsView } from './components/SettingsView';

const STORAGE_KEYS = {
  settings: 'vk_ai_settings_v1',
  chat: 'vk_ai_chat_v1',
  drafts: 'vk_ai_drafts_v1',
  summaries: 'vk_ai_summaries_v1',
  inquiries: 'vk_ai_inquiries_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [supportTab, setSupportTab] = useState<SupportTab>('faq');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    readStorage<WorkspaceSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readStorage<ChatMessage[]>(STORAGE_KEYS.chat, INITIAL_CHAT_MESSAGES)
  );
  const [savedDrafts, setSavedDrafts] = useState<SavedEmailDraft[]>(() =>
    readStorage<SavedEmailDraft[]>(STORAGE_KEYS.drafts, [])
  );
  const [savedSummaries, setSavedSummaries] = useState<SavedSummaryItem[]>(() =>
    readStorage<SavedSummaryItem[]>(STORAGE_KEYS.summaries, [])
  );
  const [inquiries, setInquiries] = useState<SampleCustomerInquiry[]>(() =>
    readStorage<SampleCustomerInquiry[]>(STORAGE_KEYS.inquiries, SAMPLE_INQUIRIES)
  );

  const [emailPrefill, setEmailPrefill] = useState<SampleCustomerInquiry | null>(null);
  const [summaryPrefill, setSummaryPrefill] = useState<SampleCustomerInquiry | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota failures silently
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(chatMessages));
    } catch {
      // Ignore storage quota failures silently
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(savedDrafts));
    } catch {
      // Ignore storage quota failures silently
    }
  }, [savedDrafts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.summaries, JSON.stringify(savedSummaries));
    } catch {
      // Ignore storage quota failures silently
    }
  }, [savedSummaries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore storage quota failures silently
    }
  }, [inquiries]);

  const handleNavigate = (section: NavSection, nextSupportTab?: SupportTab) => {
    setActiveSection(section);
    if (nextSupportTab) {
      setSupportTab(nextSupportTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDraftReply = (inquiry: SampleCustomerInquiry) => {
    setEmailPrefill(inquiry);
    setActiveSection('email');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSummarizeInquiry = (inquiry: SampleCustomerInquiry) => {
    setSummaryPrefill(inquiry);
    setSupportTab('summarizer');
    setActiveSection('support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReplyWithText = (
    customerName: string,
    message: string,
    subject: string
  ) => {
    setEmailPrefill({
      id: 'CUSTOM',
      customerName,
      company: '',
      email: '',
      subject,
      category: 'Sales',
      priority: 'Medium',
      status: 'Open',
      receivedAt: 'Just now',
      message,
    });
    setActiveSection('email');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCycleStatus = (inquiryId: string) => {
    setInquiries((prev) =>
      prev.map((item) => {
        if (item.id !== inquiryId) return item;
        const nextStatus: SampleCustomerInquiry['status'] =
          item.status === 'Open'
            ? 'In Review'
            : item.status === 'In Review'
              ? 'Resolved'
              : 'Open';
        return { ...item, status: nextStatus };
      })
    );
  };

  const handleResetChat = () => {
    setChatMessages(INITIAL_CHAT_MESSAGES);
  };

  const handleSaveDraft = (draft: SavedEmailDraft) => {
    setSavedDrafts((prev) => [draft, ...prev].slice(0, 20));
  };

  const handleDeleteDraft = (id: string) => {
    setSavedDrafts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveSummary = (item: SavedSummaryItem) => {
    setSavedSummaries((prev) => [item, ...prev].slice(0, 20));
  };

  const handleDeleteSummary = (id: string) => {
    setSavedSummaries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetWorkspaceData = () => {
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setSavedDrafts([]);
    setSavedSummaries([]);
    setInquiries(SAMPLE_INQUIRIES);
  };

  const clearEmailPrefill = useCallback(() => setEmailPrefill(null), []);
  const clearSummaryPrefill = useCallback(() => setSummaryPrefill(null), []);

  return (
    <div className="min-h-dvh flex bg-[#F4F7FB] text-[#102A43]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        ownerName={settings.ownerName}
        businessName={settings.businessName}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-dvh">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickChat={() => handleNavigate('chat')}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full max-w-[1280px] mx-auto">
          {activeSection === 'home' && (
            <HomeView
              ownerName={settings.ownerName}
              businessName={settings.businessName}
              inquiries={inquiries}
              savedDraftsCount={savedDrafts.length}
              savedSummariesCount={savedSummaries.length}
              onNavigate={handleNavigate}
              onDraftReply={handleDraftReply}
              onSummarizeInquiry={handleSummarizeInquiry}
              onCycleStatus={handleCycleStatus}
            />
          )}

          {activeSection === 'chat' && (
            <ChatView
              messages={chatMessages}
              onChangeMessages={setChatMessages}
              onResetChat={handleResetChat}
              settings={settings}
            />
          )}

          {activeSection === 'email' && (
            <EmailAssistantView
              settings={settings}
              prefillInquiry={emailPrefill}
              onClearPrefill={clearEmailPrefill}
              savedDrafts={savedDrafts}
              onSaveDraft={handleSaveDraft}
              onDeleteDraft={handleDeleteDraft}
            />
          )}

          {activeSection === 'support' && (
            <SupportView
              activeTab={supportTab}
              onChangeTab={setSupportTab}
              settings={settings}
              prefillInquiry={summaryPrefill}
              onClearPrefill={clearSummaryPrefill}
              savedSummaries={savedSummaries}
              onSaveSummary={handleSaveSummary}
              onDeleteSummary={handleDeleteSummary}
              onOpenReplyWithText={handleOpenReplyWithText}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={setSettings}
              onResetWorkspaceData={handleResetWorkspaceData}
              counts={{
                chatMessages: chatMessages.length,
                savedDrafts: savedDrafts.length,
                savedSummaries: savedSummaries.length,
              }}
            />
          )}
        </main>

        <footer className="mt-auto border-t border-[#D6E2EF] bg-white px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px] text-[#486581]">
            <p className="font-medium text-[#0B1E3D]">Created by Videsh Kumar</p>
            <p className="text-[#627D98]">
              VK AI Business Assistant · Sample customer data only
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
