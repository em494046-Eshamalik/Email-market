import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { ParsedContact, EmailReply, DashboardStats } from './types';

// Global Prisma instance for Next.js hot reload
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// File fallback storage path
const DATA_DIR = path.join(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'outreach_store.json');

interface FallbackStore {
  account: {
    email: string | null;
    accessToken: string | null;
    refreshToken: string | null;
    expiryDate: number | null;
    isConnected: boolean;
    isTestMode: boolean;
    lastConnected: string | null;
  };
  contacts: (ParsedContact & { id: string; createdAt: string; updatedAt: string })[];
  sentEmails: {
    id: string;
    contactId?: string;
    recipientEmail: string;
    contactName?: string;
    businessName?: string;
    subject: string;
    body: string;
    messageId?: string;
    threadId?: string;
    status: string;
    errorMessage?: string;
    sentAt: string;
  }[];
  replies: EmailReply[];
}

function getInitialStore(): FallbackStore {
  return {
    account: {
      email: null,
      accessToken: null,
      refreshToken: null,
      expiryDate: null,
      isConnected: false,
      isTestMode: false,
      lastConnected: null,
    },
    contacts: [],
    sentEmails: [],
    replies: [],
  };
}

function readFallbackStore(): FallbackStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial = getInitialStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const data = fs.readFileSync(STORE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading fallback store:', err);
    return getInitialStore();
  }
}

function writeFallbackStore(store: FallbackStore) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing fallback store:', err);
  }
}

let isPostgresAvailable: boolean | null = null;

export async function checkDatabaseConnection(): Promise<boolean> {
  if (isPostgresAvailable !== null) return isPostgresAvailable;

  try {
    // Quick test query to verify PostgreSQL accessibility
    await prisma.$queryRaw`SELECT 1`;
    isPostgresAvailable = true;
    console.log('✓ Successfully connected to PostgreSQL database');
    return true;
  } catch (err) {
    isPostgresAvailable = false;
    console.warn('PostgreSQL database not yet initialized or unreachable. Using local store fallback.');
    return false;
  }
}

// ---------------- ACCOUNT HELPERS ----------------

export async function getConnectedAccount() {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      const acc = await prisma.account.findFirst({
        where: { isConnected: true },
        orderBy: { updatedAt: 'desc' },
      });
      if (acc) {
        return {
          email: acc.email,
          accessToken: acc.accessToken,
          refreshToken: acc.refreshToken || undefined,
          expiryDate: acc.expiryDate ? Number(acc.expiryDate) : undefined,
          isConnected: acc.isConnected,
          isTestMode: false,
          lastConnected: acc.updatedAt.toISOString(),
        };
      }
    } catch (err) {
      console.warn('Prisma getConnectedAccount error:', err);
    }
  }

  // Fallback
  const store = readFallbackStore();
  return store.account;
}

export async function saveConnectedAccount(accountData: {
  email: string;
  accessToken: string;
  refreshToken?: string;
  expiryDate?: number;
  isTestMode?: boolean;
}) {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      await prisma.account.upsert({
        where: { email: accountData.email },
        update: {
          accessToken: accountData.accessToken,
          refreshToken: accountData.refreshToken,
          expiryDate: accountData.expiryDate ? BigInt(accountData.expiryDate) : null,
          isConnected: true,
        },
        create: {
          email: accountData.email,
          accessToken: accountData.accessToken,
          refreshToken: accountData.refreshToken,
          expiryDate: accountData.expiryDate ? BigInt(accountData.expiryDate) : null,
          isConnected: true,
        },
      });
    } catch (err) {
      console.warn('Prisma saveConnectedAccount error:', err);
    }
  }

  // Always update store as well
  const store = readFallbackStore();
  store.account = {
    email: accountData.email,
    accessToken: accountData.accessToken,
    refreshToken: accountData.refreshToken || null,
    expiryDate: accountData.expiryDate || null,
    isConnected: true,
    isTestMode: Boolean(accountData.isTestMode),
    lastConnected: new Date().toISOString(),
  };
  writeFallbackStore(store);
  return store.account;
}

export async function disconnectAccount() {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      await prisma.account.updateMany({
        data: { isConnected: false },
      });
    } catch (err) {
      console.warn('Prisma disconnectAccount error:', err);
    }
  }

  const store = readFallbackStore();
  store.account.isConnected = false;
  store.account.isTestMode = false;
  writeFallbackStore(store);
}

// ---------------- CONTACT HELPERS ----------------

export async function saveContacts(contacts: ParsedContact[]) {
  const isPg = await checkDatabaseConnection();
  const validContacts = contacts.filter((c) => c.isValid && !c.isDuplicate);

  if (isPg) {
    try {
      for (const c of validContacts) {
        await prisma.contact.upsert({
          where: { email: c.email },
          update: {
            contactName: c.contactName,
            businessName: c.businessName,
            customFields: c.customFields || {},
            isValid: true,
            status: 'IDLE',
          },
          create: {
            email: c.email,
            contactName: c.contactName,
            businessName: c.businessName,
            customFields: c.customFields || {},
            isValid: true,
            status: 'IDLE',
          },
        });
      }
    } catch (err) {
      console.warn('Prisma saveContacts error:', err);
    }
  }

  const store = readFallbackStore();
  const now = new Date().toISOString();
  
  // Merge contacts by email (deduplicating against existing)
  const existingMap = new Map(store.contacts.map((c) => [c.email.toLowerCase(), c]));
  
  for (const c of validContacts) {
    const key = c.email.toLowerCase();
    existingMap.set(key, {
      ...c,
      id: existingMap.get(key)?.id || `c_${Math.random().toString(36).slice(2, 10)}`,
      status: 'IDLE',
      createdAt: existingMap.get(key)?.createdAt || now,
      updatedAt: now,
    });
  }

  store.contacts = Array.from(existingMap.values());
  writeFallbackStore(store);

  return store.contacts;
}

export async function getContacts() {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      const contacts = await prisma.contact.findMany({
        orderBy: { createdAt: 'desc' },
      });
      if (contacts.length > 0) {
        return contacts.map((c) => ({
          id: c.id,
          email: c.email,
          contactName: c.contactName || undefined,
          businessName: c.businessName || undefined,
          customFields: (c.customFields as Record<string, string>) || {},
          isValid: c.isValid,
          isDuplicate: false,
          status: c.status as any,
        }));
      }
    } catch (err) {
      console.warn('Prisma getContacts error:', err);
    }
  }

  const store = readFallbackStore();
  return store.contacts;
}

export async function clearContacts() {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      await prisma.contact.deleteMany({});
    } catch (err) {
      console.warn('Prisma clearContacts error:', err);
    }
  }

  const store = readFallbackStore();
  store.contacts = [];
  writeFallbackStore(store);
}

// ---------------- SENT EMAIL HELPERS ----------------

export async function recordSentEmail(data: {
  contactId?: string;
  recipientEmail: string;
  contactName?: string;
  businessName?: string;
  subject: string;
  body: string;
  messageId?: string;
  threadId?: string;
  status: 'SENT' | 'FAILED' | 'TEST';
  errorMessage?: string;
}) {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      await prisma.sentEmail.create({
        data: {
          recipientEmail: data.recipientEmail,
          contactName: data.contactName,
          businessName: data.businessName,
          subject: data.subject,
          body: data.body,
          messageId: data.messageId,
          threadId: data.threadId,
          status: data.status,
          errorMessage: data.errorMessage,
        },
      });

      if (data.status === 'SENT') {
        await prisma.contact.updateMany({
          where: { email: data.recipientEmail },
          data: { status: 'SENT' },
        });
      }
    } catch (err) {
      console.warn('Prisma recordSentEmail error:', err);
    }
  }

  const store = readFallbackStore();
  const id = `s_${Math.random().toString(36).slice(2, 10)}`;
  store.sentEmails.push({
    ...data,
    id,
    sentAt: new Date().toISOString(),
  });

  // Update contact status
  const targetContact = store.contacts.find((c) => c.email.toLowerCase() === data.recipientEmail.toLowerCase());
  if (targetContact) {
    targetContact.status = data.status === 'SENT' ? 'SENT' : 'FAILED';
  }

  writeFallbackStore(store);
}

export async function getSentEmails() {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      const list = await prisma.sentEmail.findMany({
        orderBy: { sentAt: 'desc' },
        take: 100,
      });
      if (list.length > 0) {
        return list.map((s) => ({
          ...s,
          sentAt: s.sentAt.toISOString(),
          contactId: s.contactId || undefined,
          contactName: s.contactName || undefined,
          businessName: s.businessName || undefined,
          messageId: s.messageId || undefined,
          threadId: s.threadId || undefined,
          errorMessage: s.errorMessage || undefined,
        }));
      }
    } catch (err) {
      console.warn('Prisma getSentEmails error:', err);
    }
  }

  const store = readFallbackStore();
  return store.sentEmails;
}

// ---------------- REPLIES HELPERS ----------------

export async function saveReply(reply: EmailReply) {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      await prisma.reply.upsert({
        where: { id: reply.id },
        update: {
          classification: reply.classification,
          confidence: reply.confidence,
          reasoning: reply.reasoning,
        },
        create: {
          id: reply.id,
          threadId: reply.threadId,
          senderEmail: reply.senderEmail,
          senderName: reply.senderName,
          subject: reply.subject,
          snippet: reply.snippet,
          fullBody: reply.fullBody,
          classification: reply.classification,
          confidence: reply.confidence,
          reasoning: reply.reasoning,
          receivedAt: new Date(reply.receivedAt),
          isRead: reply.isRead,
        },
      });

      // Update contact status to REPLIED
      await prisma.contact.updateMany({
        where: { email: reply.senderEmail },
        data: { status: 'REPLIED' },
      });
    } catch (err) {
      console.warn('Prisma saveReply error:', err);
    }
  }

  const store = readFallbackStore();
  const existingIdx = store.replies.findIndex((r) => r.id === reply.id || r.threadId === reply.threadId);
  if (existingIdx >= 0) {
    store.replies[existingIdx] = reply;
  } else {
    store.replies.unshift(reply);
  }

  const contact = store.contacts.find((c) => c.email.toLowerCase() === reply.senderEmail.toLowerCase());
  if (contact) {
    contact.status = 'REPLIED';
  }

  writeFallbackStore(store);
}

export async function getReplies(): Promise<EmailReply[]> {
  const isPg = await checkDatabaseConnection();
  if (isPg) {
    try {
      const replies = await prisma.reply.findMany({
        orderBy: { receivedAt: 'desc' },
      });
      if (replies.length > 0) {
        return replies.map((r) => ({
          id: r.id,
          threadId: r.threadId,
          senderEmail: r.senderEmail,
          senderName: r.senderName || undefined,
          subject: r.subject,
          snippet: r.snippet,
          fullBody: r.fullBody,
          classification: r.classification as any,
          confidence: r.confidence || undefined,
          reasoning: r.reasoning || undefined,
          receivedAt: r.receivedAt.toISOString(),
          isRead: r.isRead,
        }));
      }
    } catch (err) {
      console.warn('Prisma getReplies error:', err);
    }
  }

  const store = readFallbackStore();
  return store.replies;
}

export async function markReplyRead(replyId: string) {
  const store = readFallbackStore();
  const r = store.replies.find((rep) => rep.id === replyId);
  if (r) {
    r.isRead = true;
    writeFallbackStore(store);
  }
}

// ---------------- DASHBOARD STATS ----------------

export async function getDashboardStats(): Promise<DashboardStats> {
  const store = readFallbackStore();
  const contacts = await getContacts();
  const sentEmails = await getSentEmails();
  const replies = await getReplies();

  const actualSent = sentEmails.filter((s) => s.status === 'SENT').length;
  const actualFailed = sentEmails.filter((s) => s.status === 'FAILED').length;
  const interestedCount = replies.filter((r) => r.classification === 'INTERESTED').length;
  const notInterestedCount = replies.filter((r) => r.classification === 'NOT_INTERESTED').length;
  const reviewCount = replies.filter((r) => r.classification === 'NEEDS_REVIEW').length;

  const conversionRate = actualSent > 0 ? Number(((interestedCount / actualSent) * 100).toFixed(1)) : 0;

  return {
    totalContacts: contacts.length,
    sentEmails: actualSent,
    failedEmails: actualFailed,
    totalReplies: replies.length,
    interestedLeads: interestedCount,
    notInterested: notInterestedCount,
    needsReview: reviewCount,
    conversionRate,
  };
}
