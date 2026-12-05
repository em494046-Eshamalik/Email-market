export interface ParsedContact {
  id?: string;
  email: string;
  contactName?: string;
  businessName?: string;
  customFields?: Record<string, string>;
  isValid: boolean;
  isDuplicate?: boolean;
  status?: 'IDLE' | 'SENT' | 'FAILED' | 'REPLIED';
}

export interface FileParseResult {
  contacts: ParsedContact[];
  totalRows: number;
  validCount: number;
  duplicateCount: number;
  invalidCount: number;
  detectedColumns: {
    email: string | null;
    contactName: string | null;
    businessName: string | null;
    allColumns: string[];
  };
  samplePreview: ParsedContact[];
}

export interface AccountInfo {
  email: string | null;
  isConnected: boolean;
  isTestMode?: boolean;
  lastConnected?: string;
  quotaUsedToday?: number;
  dailyQuotaLimit?: number;
}

export interface SendCampaignOptions {
  subjectTemplate: string;
  bodyTemplate: string;
  delaySeconds: number; // throttling delay between emails
  selectedContactIds?: string[];
  testMode?: boolean;
}

export type ReplyClassification = 'INTERESTED' | 'NOT_INTERESTED' | 'NEEDS_REVIEW';

export interface EmailReply {
  id: string;
  threadId: string;
  senderEmail: string;
  senderName?: string;
  subject: string;
  snippet: string;
  fullBody: string;
  classification: ReplyClassification;
  confidence?: number;
  reasoning?: string;
  receivedAt: string;
  isRead: boolean;
}

export interface DashboardStats {
  totalContacts: number;
  sentEmails: number;
  failedEmails: number;
  totalReplies: number;
  interestedLeads: number;
  notInterested: number;
  needsReview: number;
  conversionRate: number; // (interested / sent) * 100
}
