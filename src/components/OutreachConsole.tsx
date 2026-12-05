'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AccountStatus } from '@/components/AccountStatus';
import { ContactUploader } from '@/components/ContactUploader';
import { MessageBox } from '@/components/MessageBox';
import { LivePreview } from '@/components/LivePreview';
import { SendConfirmationModal } from '@/components/SendConfirmationModal';
import { SendingProgress } from '@/components/SendingProgress';
import { ReplyMonitor } from '@/components/ReplyMonitor';
import { StatsDashboard } from '@/components/StatsDashboard';
import { SetupGuideModal } from '@/components/SetupGuideModal';
import { AudioNotification, playChimeSound } from '@/components/AudioNotification';
import { ParsedContact, AccountInfo, EmailReply, DashboardStats, FileParseResult } from '@/lib/types';
import { Sparkles, Bot, ShieldCheck } from 'lucide-react';

export default function OutreachConsole() {
  // State
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [googleConfigured, setGoogleConfigured] = useState(false);
  const [contacts, setContacts] = useState<ParsedContact[]>([]);
  const [detectedColumns, setDetectedColumns] = useState<FileParseResult['detectedColumns'] | undefined>(undefined);
  const [replies, setReplies] = useState<EmailReply[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalContacts: 0,
    sentEmails: 0,
    failedEmails: 0,
    totalReplies: 0,
    interestedLeads: 0,
    notInterested: 0,
    needsReview: 0,
    conversionRate: 0,
  });

  // Compose State
  const [subject, setSubject] = useState('Quick question regarding {{Business Name}}');
  const [body, setBody] = useState(
    `Hi {{Contact Name}},\n\nI was looking into {{Business Name}} and noticed the great work your team is doing.\n\nWe recently helped similar teams scale cold outreach and book 3x more qualified sales meetings with zero manual work.\n\nWould you be open to a brief 5-minute call this Thursday to see if it makes sense for {{Business Name}}?\n\nBest regards,\n[Your Name]`
  );

  // Modals & UI Controls
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [syncingReplies, setSyncingReplies] = useState(false);

  // Sending progress state
  const [sendProgress, setSendProgress] = useState({
    total: 0,
    current: 0,
    results: [] as { email: string; status: string; error?: string }[],
    isCompleted: false,
  });

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      // 1. Account
      const accRes = await fetch('/api/account');
      if (accRes.ok) {
        const accData = await accRes.json();
        if (accData.success) {
          setAccount(accData.account);
          setGoogleConfigured(accData.googleConfigured);
        }
      }

      // 2. Contacts
      const contactRes = await fetch('/api/contacts');
      if (contactRes.ok) {
        const cData = await contactRes.json();
        if (cData.success && Array.isArray(cData.contacts)) {
          setContacts(cData.contacts);
        }
      }

      // 3. Stats & Replies
      const statsRes = await fetch('/api/stats');
      if (statsRes.ok) {
        const sData = await statsRes.json();
        if (sData.success) {
          setStats(sData.stats);
          if (Array.isArray(sData.recentReplies)) {
            setReplies(sData.recentReplies);
          }
        }
      }
    } catch (err) {
      console.error('Error loading initial data:', err);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // Check URL parameters (e.g. ?connected=true)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('connected') === 'true') {
        playChimeSound();
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, [fetchData]);

  // Handle uploaded file result
  const handleUploadSuccess = (validContacts: ParsedContact[], parseResult?: FileParseResult) => {
    setContacts(validContacts);
    if (parseResult) {
      setDetectedColumns(parseResult.detectedColumns);
    }
    fetchData();
  };

  const handleClearContacts = async () => {
    if (!confirm('Clear all uploaded contacts?')) return;
    try {
      await fetch('/api/contacts', { method: 'DELETE' });
      setContacts([]);
      fetchData();
    } catch (err) {
      console.error('Failed to clear contacts:', err);
    }
  };

  // Launch campaign
  const handleStartSending = async (delaySeconds: number) => {
    setShowConfirmModal(false);
    setShowProgressModal(true);

    const validContacts = contacts.filter((c) => c.isValid && !c.isDuplicate);
    setSendProgress({
      total: validContacts.length,
      current: 0,
      results: [],
      isCompleted: false,
    });

    try {
      const res = await fetch('/api/campaigns/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectTemplate: subject,
          bodyTemplate: body,
          delaySeconds,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSendProgress({
          total: data.total,
          current: data.total,
          results: data.results || [],
          isCompleted: true,
        });
        fetchData();
      } else {
        alert(`Sending error: ${data.error || 'Failed to complete campaign'}`);
        setShowProgressModal(false);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
      setShowProgressModal(false);
    }
  };

  // Sync replies from Gmail
  const handleSyncReplies = async () => {
    setSyncingReplies(true);
    try {
      const res = await fetch('/api/campaigns/check-replies', { method: 'POST' });
      const data = await res.json();

      if (data.success) {
        setReplies(data.allReplies || []);
        if (data.positiveRepliesCount > 0) {
          playChimeSound();
        }
        fetchData();
      } else {
        alert(data.error || 'Failed to check replies');
      }
    } catch (err: any) {
      console.error('Failed to sync replies:', err);
    } finally {
      setSyncingReplies(false);
    }
  };

  // Extract available dynamic placeholders
  const availablePlaceholders: string[] = [];
  if (detectedColumns?.allColumns) {
    detectedColumns.allColumns.forEach((c) => {
      if (c && !['email', 'contact name', 'business name'].includes(c.toLowerCase())) {
        availablePlaceholders.push(c);
      }
    });
  }

  const positiveReplies = replies.filter((r) => r.classification === 'INTERESTED');

  return (
    <main className="min-h-screen text-slate-100 pb-16">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/40 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-black text-lg">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                AI Email Outreach Console
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                  Gmail & AI
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">
                Personalized Mass Sending • Gmail Rate Throttling • AI Reply Classification
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGuideModal(true)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium px-3 py-1.5 rounded-lg border border-indigo-500/30 hover:bg-indigo-500/10 transition"
            >
              Setup Guide & Instructions
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top: Stats Dashboard */}
        <StatsDashboard stats={stats} />

        {/* Section 1: Connect Gmail Account */}
        <AccountStatus
          account={account}
          googleConfigured={googleConfigured}
          onRefresh={fetchData}
          onOpenGuide={() => setShowGuideModal(true)}
        />

        {/* Section 2: Two Column Core Workflow (Upload File + Compose / Preview) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Upload Contacts File */}
          <div className="lg:col-span-5 space-y-6">
            <ContactUploader
              contacts={contacts}
              onUploadSuccess={handleUploadSuccess}
              onClear={handleClearContacts}
              detectedColumns={detectedColumns}
            />
          </div>

          {/* Right Column: Message Box & Live Preview */}
          <div className="lg:col-span-7 space-y-6">
            <MessageBox
              subject={subject}
              body={body}
              onSubjectChange={setSubject}
              onBodyChange={setBody}
              availablePlaceholders={availablePlaceholders}
            />

            <LivePreview
              contacts={contacts}
              subject={subject}
              body={body}
              connectedEmail={account?.email || null}
              onOpenSendModal={() => setShowConfirmModal(true)}
            />
          </div>
        </div>

        {/* Section 3: Inbound Reply Monitoring & AI Classification */}
        <ReplyMonitor
          replies={replies}
          onSyncReplies={handleSyncReplies}
          syncing={syncingReplies}
        />
      </div>

      {/* Modals & Audio Alerts */}
      <SendConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleStartSending}
        contacts={contacts}
        senderEmail={account?.email || null}
        quotaUsedToday={account?.quotaUsedToday || 0}
      />

      <SendingProgress
        isOpen={showProgressModal}
        total={sendProgress.total}
        current={sendProgress.current}
        results={sendProgress.results}
        isCompleted={sendProgress.isCompleted}
        onClose={() => setShowProgressModal(false)}
      />

      <SetupGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
      />

      <AudioNotification
        positiveReplies={positiveReplies}
        onDismiss={(id) => {
          setReplies((prev) =>
            prev.map((r) => (r.id === id ? { ...r, isRead: true } : r))
          );
        }}
        onSelectReply={() => {}}
      />
    </main>
  );
}
