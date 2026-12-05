'use client';

import React, { useState, useRef } from 'react';
import { Mail, Sparkles, Wand2, Plus, Info } from 'lucide-react';

interface MessageBoxProps {
  subject: string;
  body: string;
  onSubjectChange: (val: string) => void;
  onBodyChange: (val: string) => void;
  availablePlaceholders: string[];
}

export const MessageBox: React.FC<MessageBoxProps> = ({
  subject,
  body,
  onSubjectChange,
  onBodyChange,
  availablePlaceholders,
}) => {
  const [activeField, setActiveField] = useState<'subject' | 'body'>('body');
  const [polishing, setPolishing] = useState(false);
  const [tone, setTone] = useState<'persuasive' | 'friendly' | 'concise' | 'professional'>('persuasive');

  const subjectRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // Insert placeholder at current cursor position
  const insertPlaceholder = (tag: string) => {
    const placeholderText = `{{${tag}}}`;

    if (activeField === 'subject' && subjectRef.current) {
      const input = subjectRef.current;
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const newSubject = subject.slice(0, start) + placeholderText + subject.slice(end);
      onSubjectChange(newSubject);
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + placeholderText.length, start + placeholderText.length);
      }, 0);
    } else if (bodyRef.current) {
      const textarea = bodyRef.current;
      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const newBody = body.slice(0, start) + placeholderText + body.slice(end);
      onBodyChange(newBody);
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + placeholderText.length, start + placeholderText.length);
      }, 0);
    }
  };

  const handleAiPolish = async () => {
    setPolishing(true);
    try {
      const res = await fetch('/api/ai/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body, tone }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.subject) onSubjectChange(data.subject);
        if (data.body) onBodyChange(data.body);
      }
    } catch (err) {
      console.error('Failed to polish with AI:', err);
    } finally {
      setPolishing(false);
    }
  };

  const defaultPills = ['Business Name', 'Contact Name'];
  const allPills = Array.from(new Set([...defaultPills, ...availablePlaceholders]));

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-indigo-400" />
            Compose Message
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Use dynamic placeholders that will automatically personalize for every recipient
          </p>
        </div>

        {/* AI Polish Controls */}
        <div className="flex items-center gap-2">
          <select
            value={tone}
            onChange={(e: any) => setTone(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="persuasive">Persuasive (High Reply)</option>
            <option value="friendly">Friendly & Warm</option>
            <option value="concise">Concise (3 Sentences)</option>
            <option value="professional">Professional B2B</option>
          </select>

          <button
            type="button"
            onClick={handleAiPolish}
            disabled={polishing}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-medium rounded-lg shadow-md transition active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {polishing ? 'AI Polishing...' : 'AI Polish Draft'}
          </button>
        </div>
      </div>

      {/* Placeholders Bar */}
      <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-1">
          Insert Placeholders:
        </span>
        {allPills.map((pill) => (
          <button
            key={pill}
            type="button"
            onClick={() => insertPlaceholder(pill)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-indigo-500/10 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition hover:scale-105 active:scale-95"
            title={`Click to insert {{${pill}}}`}
          >
            <Plus className="w-3 h-3 text-indigo-400" />
            {`{{${pill}}}`}
          </button>
        ))}
      </div>

      {/* Subject Line */}
      <div>
        <label className="block text-xs font-medium text-slate-300 mb-1.5">
          Email Subject Line
        </label>
        <input
          ref={subjectRef}
          type="text"
          value={subject}
          onFocus={() => setActiveField('subject')}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="e.g. Quick question regarding {{Business Name}}"
          className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition shadow-inner font-normal"
        />
      </div>

      {/* Message Body */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-medium text-slate-300">
            Email Message Body
          </label>
          <span className="text-[11px] text-slate-400">
            Supports variables like <code className="text-indigo-300">{`{{Contact Name}}`}</code> and <code className="text-indigo-300">{`{{Business Name}}`}</code>
          </span>
        </div>
        <textarea
          ref={bodyRef}
          rows={7}
          value={body}
          onFocus={() => setActiveField('body')}
          onChange={(e) => onBodyChange(e.target.value)}
          placeholder={`Hi {{Contact Name}},\n\nI was researching {{Business Name}} and noticed the great work your team is doing.\n\nWe recently helped similar teams scale cold outreach and book 3x more discovery calls with zero manual work.\n\nWould you be open to a quick 5-minute call this Thursday to see if it might be a fit for {{Business Name}}?\n\nBest regards,\n[Your Name]`}
          className="w-full bg-slate-800/90 border border-slate-700 rounded-xl p-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition shadow-inner resize-y font-normal leading-relaxed"
        />
      </div>
    </div>
  );
};
