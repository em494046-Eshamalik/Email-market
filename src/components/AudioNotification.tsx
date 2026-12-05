'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Sparkles, CheckCircle2, X } from 'lucide-react';
import { EmailReply } from '@/lib/types';

interface AudioNotificationProps {
  positiveReplies: EmailReply[];
  onDismiss: (id: string) => void;
  onSelectReply: (reply: EmailReply) => void;
}

// Web Audio API pure synthesizer (plays crystal-clear chime without external audio file)
export function playChimeSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 (major chord chime)

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.1);

      gain.gain.setValueAtTime(0, ctx.currentTime + index * 0.1);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + index * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.1 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + index * 0.1);
      osc.stop(ctx.currentTime + index * 0.1 + 0.7);
    });
  } catch (err) {
    console.warn('Audio chime play prevented by browser policy:', err);
  }
}

export const AudioNotification: React.FC<AudioNotificationProps> = ({
  positiveReplies,
  onDismiss,
  onSelectReply,
}) => {
  const [permission, setPermission] = useState<string>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
      if (Notification.permission === 'default') {
        Notification.requestPermission().then((p) => setPermission(p));
      }
    }
  }, []);

  const unreadPositive = positiveReplies.filter((r) => !r.isRead);

  if (unreadPositive.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full animate-bounce-subtle">
      {unreadPositive.slice(0, 3).map((reply) => (
        <div
          key={reply.id}
          className="bg-slate-900/95 border-2 border-emerald-500/50 rounded-2xl p-4 shadow-2xl backdrop-blur-xl relative text-white"
        >
          <button
            onClick={() => onDismiss(reply.id)}
            className="absolute right-3 top-3 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center flex-shrink-0 animate-pulse">
              <Sparkles className="w-5 h-5" />
            </div>

            <div className="flex-1 pr-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  🔥 Positive Lead Reply!
                </span>
              </div>

              <h4 className="text-sm font-semibold text-white mt-0.5 truncate">
                {reply.senderName || reply.senderEmail}
              </h4>

              <p className="text-xs text-slate-300 mt-1 line-clamp-2 italic">
                "{reply.snippet}"
              </p>

              {reply.reasoning && (
                <p className="text-[11px] text-emerald-300/80 mt-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                  {reply.reasoning}
                </p>
              )}

              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => onSelectReply(reply)}
                  className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-sm transition"
                >
                  View Full Reply
                </button>
                <button
                  onClick={() => onDismiss(reply.id)}
                  className="px-2.5 py-1 text-slate-400 hover:text-slate-200 text-xs transition"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
