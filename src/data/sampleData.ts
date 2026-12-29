import type {
  ChatMessage,
  FaqItem,
  SampleCustomerInquiry,
  WorkspaceSettings,
} from '../types';

export const PROFILE_AVATAR_URL =
  '/src/assets/images/avatar_business_owner_1798535870115.jpg';

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  businessName: 'VK Commerce Solutions',
  ownerName: 'Videsh Kumar',
  supportEmail: 'support@vkcommerce.example',
  emailSignature: 'Best regards,\nVidesh Kumar\nVK Commerce Solutions',
  defaultTone: 'Professional',
  defaultLanguage: 'English',
  autoScrollChat: true,
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    role: 'assistant',
    content:
      'Hello! I am your VK AI Business Assistant. Ask me to draft a customer reply, polish a sales pitch, prepare meeting notes, or resolve a support scenario.',
    timestamp: 'Just now',
  },
];

export const CHAT_SUGGESTIONS: string[] = [
  'Write a polite follow-up for an unpaid invoice (7 days overdue)',
  'Give me 3 ways to calm down an upset customer about a late shipment',
  'Draft a short WhatsApp greeting for a new business inquiry',
  'Outline a simple 5-step onboarding checklist for new clients',
];

export const SAMPLE_INQUIRIES: SampleCustomerInquiry[] = [
  {
    id: 'INQ-1042',
    customerName: 'Ananya Sharma',
    company: 'Northbridge Retail',
    email: 'ananya.sharma@northbridge.example',
    subject: 'Delayed delivery for Order #48219',
    category: 'Shipping',
    priority: 'High',
    status: 'Open',
    receivedAt: '12 min ago',
    message:
      'Hi Videsh and team,\n\nWe placed order #48219 on Monday for 25 units of the Executive Desk Organizer set for our client launch event this Friday morning. The tracking link has shown "In Transit - Hub Facility" for over 48 hours without an update.\n\nWe are worried these items will not arrive before Thursday afternoon, which leaves us with no setup time. Could you please check directly with the courier today, confirm the realistic delivery window, and let us know if we can switch to express dispatch or arrange a partial refund if the deadline is missed?\n\nThank you,\nAnanya Sharma\nOperations Manager, Northbridge Retail',
  },
  {
    id: 'INQ-1041',
    customerName: 'Marcus Bennett',
    company: 'Harborview Studio',
    email: 'm.bennett@harborview.example',
    subject: 'Duplicate charge on March invoice',
    category: 'Billing',
    priority: 'High',
    status: 'In Review',
    receivedAt: '38 min ago',
    message:
      'Hello Billing Team,\n\nWhile reconciling our monthly expenses, I noticed two identical charges of $249.00 on our corporate Visa ending in 4418, both dated March 14 and referencing Invoice #INV-2094.\n\nWe only authorized one renewal for our annual business workspace plan. Please confirm whether the second transaction is a temporary authorization hold or an actual duplicate payment. If it was charged twice, please refund the duplicate amount back to the same card and send us a corrected PDF receipt for our accounting records.\n\nBest,\nMarcus Bennett',
  },
  {
    id: 'INQ-1040',
    customerName: 'Priya Nair',
    company: 'Crestline Advisory',
    email: 'priya.nair@crestline.example',
    subject: 'Bulk pricing inquiry for 60 team kits',
    category: 'Sales',
    priority: 'Medium',
    status: 'Open',
    receivedAt: '1 hr ago',
    message:
      'Hi there,\n\nWe are preparing welcome kits for 60 new hires joining next month and came across your catalog. We are interested in custom-branded notebooks, aluminum pens, and insulated travel mugs.\n\nCould you share your volume pricing tier for 60 sets, minimum lead time for logo engraving, and whether we can review one physical sample before placing the full order? Our budget approval meeting is scheduled for next Tuesday.\n\nRegards,\nPriya Nair',
  },
  {
    id: 'INQ-1039',
    customerName: 'Daniel Okafor',
    company: 'Bluepeak Logistics',
    email: 'd.okafor@bluepeak.example',
    subject: 'Request to exchange damaged keyboard',
    category: 'Returns',
    priority: 'Medium',
    status: 'Open',
    receivedAt: '2 hrs ago',
    message:
      'Good afternoon,\n\nI received my wireless ergonomic keyboard yesterday (Order #47988). The outer shipping box had a dent on the left corner, and unfortunately the Enter key on the keyboard sticks every time it is pressed.\n\nI really like the layout and would prefer a replacement unit rather than a refund. What is the quickest process to return the damaged unit and have a replacement shipped out? I have photos of both the box and the keyboard ready to send if needed.\n\nThanks,\nDaniel Okafor',
  },
  {
    id: 'INQ-1038',
    customerName: 'Sophia Chen',
    company: 'Veridian Health',
    email: 'sophia.chen@veridian.example',
    subject: 'Adding two team members to account',
    category: 'Account',
    priority: 'Low',
    status: 'Resolved',
    receivedAt: 'Yesterday',
    message:
      'Hi Support,\n\nI am the account administrator for Veridian Health. We recently hired two coordinators who need access to place supply orders and view past invoices, but they should not be able to change our billing method.\n\nCould you walk me through setting up role-based access for them and confirm whether adding extra team logins incurs any additional monthly fee?\n\nBest regards,\nSophia Chen',
  },
];

export const SAMPLE_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Orders & Shipping',
    question: 'How long does standard and express shipping take?',
    answer:
      'Standard domestic orders ship within 1 business day and typically arrive in 3 to 5 business days. Express orders placed before 2:00 PM local time are dispatched the same day for next-day or 2-day delivery.',
  },
  {
    id: 'faq-2',
    category: 'Orders & Shipping',
    question: 'How can a customer track a delayed shipment?',
    answer:
      'Customers can check real-time updates using the tracking link sent in their dispatch confirmation email. If tracking has not updated for more than 48 business hours, our team opens a priority carrier trace and sends an ETA update the same day.',
  },
  {
    id: 'faq-3',
    category: 'Returns & Refunds',
    question: 'What is your return and exchange policy?',
    answer:
      'Unused items in original packaging may be returned or exchanged within 30 days of delivery. For items damaged in transit, we send a prepaid return label and dispatch a free replacement immediately upon photo confirmation.',
  },
  {
    id: 'faq-4',
    category: 'Returns & Refunds',
    question: 'How long do approved refunds take to appear?',
    answer:
      'Refunds are processed within 2 business days after approval. Depending on the customer’s bank or card issuer, funds typically reflect on the statement within 5 to 7 business days.',
  },
  {
    id: 'faq-5',
    category: 'Billing & Payments',
    question: 'What happens if a customer sees a duplicate card charge?',
    answer:
      'Most duplicate entries are temporary bank authorization holds that clear automatically within 24 to 72 hours. If two settled charges appear for the same invoice, we issue an immediate reversal and send an updated PDF receipt.',
  },
  {
    id: 'faq-6',
    category: 'Billing & Payments',
    question: 'Do you offer volume discounts for bulk corporate orders?',
    answer:
      'Yes. Orders of 25 or more units qualify for tiered corporate pricing, dedicated account assistance, and optional custom logo branding. Quotes are typically prepared within 1 business day.',
  },
  {
    id: 'faq-7',
    category: 'Account & Support',
    question: 'Can multiple employees share one business account?',
    answer:
      'Yes. Account administrators can invite additional team members with role-based permissions (Ordering Only, Billing Viewer, or Full Admin) at no extra cost on active business plans.',
  },
  {
    id: 'faq-8',
    category: 'Account & Support',
    question: 'What are your customer support hours and response times?',
    answer:
      'Our support desk operates Monday through Saturday from 9:00 AM to 7:00 PM. Urgent shipping or billing requests are prioritized with a target first response under 2 business hours.',
  },
];

export const SAMPLE_SUMMARIZER_PRESETS: Array<{
  label: string;
  customerName: string;
  message: string;
}> = [
  {
    label: 'Delayed Launch Order',
    customerName: 'Ananya Sharma (Northbridge Retail)',
    message: SAMPLE_INQUIRIES[0].message,
  },
  {
    label: 'Duplicate Invoice Charge',
    customerName: 'Marcus Bennett (Harborview Studio)',
    message: SAMPLE_INQUIRIES[1].message,
  },
  {
    label: 'Damaged Item Exchange',
    customerName: 'Daniel Okafor (Bluepeak Logistics)',
    message: SAMPLE_INQUIRIES[3].message,
  },
];
