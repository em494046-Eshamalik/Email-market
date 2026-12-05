'use client';

import React, { useState } from 'react';
import { Eye, ChevronLeft, ChevronRight, Send, CheckCircle, AlertCircle, RefreshCw, UserCheck } from 'lucide-react';
import { ParsedContact } from '@/lib/types';
import { personalizeTemplate } from '@/lib/parser';

interface LivePreviewProps {
  contacts: ParsedContact[];
  subject: string;
  body: string;
  connectedEmail: string | null;
  onOpenSendModal: () => void;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  contacts,
  subject,
  body,
  connectedEmail,
  onOpenSendModal,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const validContacts = contacts.filter((c) => c.isValid && !c.isDuplicate);
  const currentContact = validContacts[currentIndex] || {
    email: 'sarah.jenkins@apexcloud.io',
    contactName: 'Sarah Jenkins',
    businessName: 'Apex Cloud Solutions',
    customFields: { Industry: 'SaaS', Role: 'VP of Operations' },
  };

  const renderedSubject = personalizeTemplate(subject || 'Quick question regarding {{Business Name}}', currentContact);
  const renderedBody = personalizeTemplate(
    body || 'Hi {{Contact Name}},\n\nI noticed the great work {{Business Name}} is doing...',
    currentContact
  );

  const handleNext = () => {
    if (validContacts.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % validContacts.length);
  };

  const handlePrev = () => {
    if (validContacts.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + validContacts.length) % validContacts.length);
  };

  const handleSendTestToMe = async () => {
    setSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/campaigns/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectTemplate: subject,
          bodyTemplate: body,
          testRecipientEmail: connectedEmail || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({
          success: true,
          message: data.message || `Test preview email successfully sent!`,
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Failed to send test email',
        });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err.message });
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-indigo-400" />
            Live Personalization Preview
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time preview rendered per recipient with all placeholders substituted
          </p>
        </div>

        {/* Carousel controls */}
        {validContacts.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">
              Lead {currentIndex + 1} of {validContacts.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                title="Previous Contact"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                title="Next Contact"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Recipient Badge */}
      <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">Rendering for:</span>
          <strong className="text-white">{currentContact.contactName || 'No Name'}</strong>
          <span className="text-slate-500">•</span>
          <span className="text-indigo-300 font-medium">{currentContact.businessName || 'No Company'}</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400 font-mono">{currentContact.email}</span>
        </div>

        {currentContact.customFields && Object.keys(currentContact.customFields).length > 0 && (
          <div className="flex items-center gap-1">
            {Object.entries(currentContact.customFields).map(([k, v]) => (
              <span key={k} className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px]">
                {k}: {v}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Rendered Email Mockup */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden shadow-inner">
        {/* Email Header */}
        <div className="p-3 bg-slate-900/60 border-b border-slate-800 text-xs space-y-1.5" suppressHydrationWarning>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 w-16">Subject:</span>
            <span className="font-semibold text-white" suppressHydrationWarning>{renderedSubject}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 w-16">To:</span>
            <span className="text-slate-300 font-mono" suppressHydrationWarning>
              {currentContact.contactName ? `"${currentContact.contactName}" ` : ''}&lt;{currentContact.email}&gt;
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 w-16">From:</span>
            <span className="text-slate-300 font-mono" suppressHydrationWarning>{connectedEmail || 'your.connected.gmail@gmail.com'}</span>
          </div>
        </div>

        {/* Email Body */}
        <div className="p-5 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-sans min-h-[140px]" suppressHydrationWarning>
          {renderedBody}
        </div>
      </div>

      {/* Test feedback */}
      {testResult && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            testResult.success
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {testResult.success ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
          <span>{testResult.message}</span>
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
        <button
          type="button"
          onClick={handleSendTestToMe}
          disabled={sendingTest}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition"
        >
          {sendingTest ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5 text-indigo-400" />}
          Send Test to My Email
        </button>

        <button
          type="button"
          onClick={onOpenSendModal}
          disabled={validContacts.length === 0}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition active:scale-95 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          Review & Send to {validContacts.length} Recipients
        </button>
      </div>
    </div>
  );
};
