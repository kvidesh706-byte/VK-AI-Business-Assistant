import { useMemo, useState } from 'react';
import {
  ArrowRight,
  FileText,
  HelpCircle,
  Mail,
  MessageSquareText,
  Search,
} from 'lucide-react';
import type { NavSection, SampleCustomerInquiry, SupportTab } from '../types';

interface HomeViewProps {
  ownerName: string;
  businessName: string;
  inquiries: SampleCustomerInquiry[];
  savedDraftsCount: number;
  savedSummariesCount: number;
  onNavigate: (section: NavSection, supportTab?: SupportTab) => void;
  onDraftReply: (inquiry: SampleCustomerInquiry) => void;
  onSummarizeInquiry: (inquiry: SampleCustomerInquiry) => void;
  onCycleStatus: (inquiryId: string) => void;
}

type StatusFilter = 'All' | SampleCustomerInquiry['status'];

const PRIORITY_CLASS: Record<SampleCustomerInquiry['priority'], string> = {
  High: 'text-[#B91C1C]',
  Medium: 'text-[#B45309]',
  Low: 'text-[#486581]',
};

const STATUS_CLASS: Record<SampleCustomerInquiry['status'], string> = {
  Open: 'text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE]',
  'In Review': 'text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7]',
  Resolved: 'text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7]',
};

export function HomeView({
  ownerName,
  businessName,
  inquiries,
  savedDraftsCount,
  savedSummariesCount,
  onNavigate,
  onDraftReply,
  onSummarizeInquiry,
  onCycleStatus,
}: HomeViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const openCount = inquiries.filter((item) => item.status !== 'Resolved').length;
  const resolvedCount = inquiries.filter((item) => item.status === 'Resolved').length;
  const firstName = ownerName.trim().split(/\s+/)[0] || 'Videsh';

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.customerName.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [inquiries, searchQuery, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Intro Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[13px] font-medium text-[#0284C7]">
            {businessName} · Sample workspace overview
          </p>
          <h2 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.02em] text-[#0B1E3D] leading-tight">
            Welcome back, {firstName}
          </h2>
          <p className="text-[15px] text-[#486581] leading-relaxed">
            Manage sample customer inquiries, draft polished email replies, summarize long
            support messages, and answer common questions in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('email')}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Draft Email Reply</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('support', 'summarizer')}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#D6E2EF] hover:bg-[#EAF1F8] text-[#0B1E3D] text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <FileText className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <span>Summarize Message</span>
          </button>
        </div>
      </section>

      {/* KPI Summary Strip */}
      <section aria-label="Workspace metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#D6E2EF] rounded-xl p-5">
          <p className="text-[13px] font-medium text-[#486581]">Active Inquiries</p>
          <p className="mt-2 font-mono text-[28px] sm:text-[32px] font-medium text-[#0B1E3D] tabular-nums leading-none">
            {openCount}
          </p>
          <p className="mt-2 text-[12px] text-[#627D98]">Open &amp; in review</p>
        </div>

        <div className="bg-white border border-[#D6E2EF] rounded-xl p-5">
          <p className="text-[13px] font-medium text-[#486581]">Resolved</p>
          <p className="mt-2 font-mono text-[28px] sm:text-[32px] font-medium text-[#0B1E3D] tabular-nums leading-none">
            {resolvedCount}
          </p>
          <p className="mt-2 text-[12px] text-[#627D98]">Closed in queue</p>
        </div>

        <div className="bg-white border border-[#D6E2EF] rounded-xl p-5">
          <p className="text-[13px] font-medium text-[#486581]">Email Drafts</p>
          <p className="mt-2 font-mono text-[28px] sm:text-[32px] font-medium text-[#0B1E3D] tabular-nums leading-none">
            {savedDraftsCount}
          </p>
          <p className="mt-2 text-[12px] text-[#627D98]">Saved this session</p>
        </div>

        <div className="bg-white border border-[#D6E2EF] rounded-xl p-5">
          <p className="text-[13px] font-medium text-[#486581]">Summaries Created</p>
          <p className="mt-2 font-mono text-[28px] sm:text-[32px] font-medium text-[#0B1E3D] tabular-nums leading-none">
            {savedSummariesCount}
          </p>
          <p className="mt-2 text-[12px] text-[#627D98]">Stored locally</p>
        </div>
      </section>

      {/* Core Assistant Tools */}
      <section aria-label="Business assistant tools" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="group text-left bg-white border border-[#D6E2EF] hover:border-[#7DD3FC] rounded-xl p-5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <div className="w-10 h-10 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-4">
            <MessageSquareText className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D]">
            AI Business Chat
          </h3>
          <p className="mt-1.5 text-[14px] text-[#486581] leading-relaxed">
            Ask operational questions, draft quick replies, or brainstorm client follow-ups.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0284C7] group-hover:translate-x-0.5 transition-transform">
            Open chat <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('email')}
          className="group text-left bg-white border border-[#D6E2EF] hover:border-[#7DD3FC] rounded-xl p-5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <div className="w-10 h-10 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-4">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D]">
            Email Reply Generator
          </h3>
          <p className="mt-1.5 text-[14px] text-[#486581] leading-relaxed">
            Turn incoming customer emails into clear, tailored responses with custom tone.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0284C7] group-hover:translate-x-0.5 transition-transform">
            Write a reply <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('support', 'faq')}
          className="group text-left bg-white border border-[#D6E2EF] hover:border-[#7DD3FC] rounded-xl p-5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <div className="w-10 h-10 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-4">
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-[16px] font-semibold text-[#0B1E3D]">
            Support FAQ &amp; Summarizer
          </h3>
          <p className="mt-1.5 text-[14px] text-[#486581] leading-relaxed">
            Browse searchable policy FAQs or condense lengthy customer threads in seconds.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0284C7] group-hover:translate-x-0.5 transition-transform">
            Open support hub <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* Sample Customer Inquiries Table */}
      <section className="bg-white border border-[#D6E2EF] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E2EAF3] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#0B1E3D]">
              Recent Customer Inquiries
            </h3>
            <p className="text-[13px] text-[#627D98] mt-0.5">
              Sample customer queue · Select a status to update or launch an AI action
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#627D98] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer or topic"
                aria-label="Search customer inquiries"
                className="w-full sm:w-56 pl-9 pr-3 py-2 min-h-[40px] rounded-lg border border-[#D6E2EF] bg-[#F8FAFC] text-[13px] text-[#102A43] placeholder:text-[#829AB1] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
              />
            </div>

            <div
              className="flex items-center gap-1 p-1 bg-[#EEF3F8] rounded-lg overflow-x-auto"
              role="group"
              aria-label="Filter inquiries by status"
            >
              {(['All', 'Open', 'In Review', 'Resolved'] as StatusFilter[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 min-h-[34px] text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab
                      ? 'bg-white text-[#0B1E3D] shadow-xs'
                      : 'text-[#486581] hover:text-[#0B1E3D]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredInquiries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-[15px] font-medium text-[#102A43]">
              No matching inquiries found
            </p>
            <p className="text-[13px] text-[#627D98] mt-1">
              Try clearing your search term or switching the status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="mt-4 px-4 py-2 min-h-[40px] rounded-lg border border-[#D6E2EF] text-[13px] font-medium text-[#0B1E3D] hover:bg-[#EAF1F8] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2EAF3] bg-[#F8FAFD] text-[12px] font-medium text-[#486581]">
                    <th className="py-3 px-5">Customer</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF0F6]">
                  {filteredInquiries.map((inquiry) => (
                    <tr
                      key={inquiry.id}
                      className="hover:bg-[#F7FAFE] transition-colors"
                    >
                      <td className="py-3.5 px-5 align-middle">
                        <div className="text-[14px] font-medium text-[#0B1E3D]">
                          {inquiry.customerName}
                        </div>
                        <div className="text-[12px] text-[#627D98]">{inquiry.company}</div>
                      </td>
                      <td className="py-3.5 px-4 align-middle max-w-[300px]">
                        <div className="text-[14px] text-[#102A43] truncate">
                          {inquiry.subject}
                        </div>
                        <div className="text-[12px] text-[#627D98] font-mono tabular-nums">
                          {inquiry.id} · {inquiry.receivedAt}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-middle whitespace-nowrap text-[13px]">
                        <span className="text-[#486581]">{inquiry.category}</span>
                        <span className="mx-1.5 text-[#BCCCDC]" aria-hidden="true">
                          ·
                        </span>
                        <span className={`font-medium ${PRIORITY_CLASS[inquiry.priority]}`}>
                          {inquiry.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onCycleStatus(inquiry.id)}
                          title="Click to update inquiry status"
                          className={`px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${STATUS_CLASS[inquiry.status]}`}
                        >
                          {inquiry.status}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSummarizeInquiry(inquiry)}
                            className="px-3 py-1.5 min-h-[34px] rounded-md border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[12px] font-medium text-[#102A43] transition-colors cursor-pointer"
                          >
                            Summarize
                          </button>
                          <button
                            type="button"
                            onClick={() => onDraftReply(inquiry)}
                            className="px-3 py-1.5 min-h-[34px] rounded-md bg-[#0B1E3D] hover:bg-[#122D57] text-[12px] font-medium text-white transition-colors cursor-pointer"
                          >
                            Draft Reply
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#EAF0F6]">
              {filteredInquiries.map((inquiry) => (
                <div key={inquiry.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#0B1E3D]">
                        {inquiry.customerName}
                      </p>
                      <p className="text-[12px] text-[#627D98]">{inquiry.company}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCycleStatus(inquiry.id)}
                      className={`px-2.5 py-1 rounded-md text-[12px] font-medium shrink-0 cursor-pointer ${STATUS_CLASS[inquiry.status]}`}
                    >
                      {inquiry.status}
                    </button>
                  </div>

                  <div>
                    <p className="text-[14px] font-medium text-[#102A43] leading-snug">
                      {inquiry.subject}
                    </p>
                    <p className="mt-1 text-[12px] text-[#627D98]">
                      <span>{inquiry.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className={`font-medium ${PRIORITY_CLASS[inquiry.priority]}`}>
                        {inquiry.priority} priority
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{inquiry.receivedAt}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onSummarizeInquiry(inquiry)}
                      className="min-h-[42px] px-3 rounded-lg border border-[#D6E2EF] bg-white hover:bg-[#EAF1F8] text-[13px] font-medium text-[#102A43] transition-colors cursor-pointer"
                    >
                      Summarize
                    </button>
                    <button
                      type="button"
                      onClick={() => onDraftReply(inquiry)}
                      className="min-h-[42px] px-3 rounded-lg bg-[#0B1E3D] hover:bg-[#122D57] text-[13px] font-medium text-white transition-colors cursor-pointer"
                    >
                      Draft Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
