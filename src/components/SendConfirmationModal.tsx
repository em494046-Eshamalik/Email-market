'use client';

import React, { useState } from 'react';
import { AlertTriangle, Send, Clock, ShieldCheck, X } from 'lucide-react';
import { ParsedContact } from '@/lib/types';

interface SendConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (delaySeconds: number) => void;
  contacts: ParsedContact[];
  senderEmail: string | null;
  quotaUsedToday: number;
}

export const SendConfirmationModal: React.FC<SendConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  contacts,
  senderEmail,
  quotaUsedToday,
}) => {
  const [delaySeconds, setDelaySeconds] = useState(3);

  if (!isOpen) return null;

  const validCount = contacts.filter((c) => c.isValid && !c.isDuplicate).length;
  const estimatedSeconds = validCount * delaySeconds;
  const estimatedMinutes = Math.ceil(estimatedSeconds / 60);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-slate-200">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Confirm Outreach Campaign</h3>
            <p className="text-xs text-slate-400">Review sending settings and rate limits</p>
          </div>
        </div>

        {/* Overview Box */}
        <div className="space-y-3 mb-5 p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Sender Account:</span>
            <span className="font-semibold text-white font-mono">{senderEmail || 'Not Connected'}</span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Recipients to Email:</span>
            <span className="font-bold text-emerald-400">{validCount} Contacts</span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Estimated Duration:</span>
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              {estimatedSeconds < 60 ? `~${estimatedSeconds} seconds` : `~${estimatedMinutes} minutes`}
            </span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400">Gmail Quota After Send:</span>
            <span className="text-slate-300">
              {quotaUsedToday + validCount} / 500 emails
            </span>
          </div>
        </div>

        {/* Safety Throttle Slider */}
        <div className="mb-6 space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Safety Delay Between Emails:
            </label>
            <span className="text-xs font-mono font-bold text-indigo-300 px-2 py-0.5 bg-indigo-500/10 rounded-md border border-indigo-500/20">
              {delaySeconds} seconds
            </span>
          </div>

          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={delaySeconds}
            onChange={(e) => setDelaySeconds(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />

          <p className="text-[11px] text-slate-400">
            Spacing out sends mimics human sending behavior, ensuring high inbox deliverability and preventing spam filter flags.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(delaySeconds)}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition active:scale-95"
          >
            <Send className="w-4 h-4" />
            Yes, Start Sending Emails
          </button>
        </div>
      </div>
    </div>
  );
};
