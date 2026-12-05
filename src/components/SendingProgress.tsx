'use client';

import React from 'react';
import { Send, CheckCircle2, AlertCircle, RefreshCw, X } from 'lucide-react';

interface SendingProgressProps {
  isOpen: boolean;
  total: number;
  current: number;
  results: { email: string; status: string; error?: string }[];
  isCompleted: boolean;
  onClose: () => void;
}

export const SendingProgress: React.FC<SendingProgressProps> = ({
  isOpen,
  total,
  current,
  results,
  isCompleted,
  onClose,
}) => {
  if (!isOpen) return null;

  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  const sentCount = results.filter((r) => r.status === 'SENT').length;
  const failedCount = results.filter((r) => r.status === 'FAILED').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-slate-200">
        {isCompleted && (
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {isCompleted ? 'Outreach Campaign Completed!' : 'Sending Outreach Emails...'}
            </h3>
            <p className="text-xs text-slate-400">
              {isCompleted
                ? `Finished sending to ${total} recipients`
                : `Throttling sends to respect Gmail rate limits (${current} of ${total} processed)`}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 mb-5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-300">Progress</span>
            <span className="text-indigo-400 font-mono">{percentage}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700/60 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${Math.max(percentage, 5)}%` }}
            />
          </div>
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">Total</span>
            <p className="text-base font-bold text-white mt-0.5">{total}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">Sent</span>
            <p className="text-base font-bold text-emerald-400 mt-0.5">{sentCount}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-medium">Failed</span>
            <p className="text-base font-bold text-rose-400 mt-0.5">{failedCount}</p>
          </div>
        </div>

        {/* Live Event Log */}
        <div className="max-h-48 overflow-y-auto rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2 text-xs font-mono">
          {results.length === 0 ? (
            <p className="text-slate-500 italic text-center py-4 font-sans">
              Initializing Gmail pipeline...
            </p>
          ) : (
            results.map((res, i) => (
              <div
                key={res.email + i}
                className="flex items-center justify-between py-1 border-b border-slate-900 last:border-none"
              >
                <span className="text-slate-300 truncate max-w-[280px]">{res.email}</span>
                {res.status === 'SENT' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sent
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-rose-400 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" /> Failed
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Close Button when done */}
        {isCompleted && (
          <div className="mt-5 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-500/25 transition active:scale-95"
            >
              Done & View Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
