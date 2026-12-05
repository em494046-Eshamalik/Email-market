'use client';

import React, { useState } from 'react';
import { Mail, CheckCircle2, AlertCircle, HelpCircle, Power, ShieldCheck, Zap } from 'lucide-react';
import { AccountInfo } from '@/lib/types';

interface AccountStatusProps {
  account: AccountInfo | null;
  googleConfigured: boolean;
  onRefresh: () => void;
  onOpenGuide: () => void;
}

export const AccountStatus: React.FC<AccountStatusProps> = ({
  account,
  googleConfigured,
  onRefresh,
  onOpenGuide,
}) => {
  const [loading, setLoading] = useState(false);

  const handleConnectGmail = () => {
    window.location.href = '/api/auth/google';
  };

  const handleToggleTestMode = async () => {
    setLoading(true);
    try {
      const isCurrentlyTest = account?.isTestMode;
      const res = await fetch('/api/account/test-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enable: !isCurrentlyTest }),
      });
      const data = await res.json();
      if (data.success) {
        onRefresh();
      }
    } catch (err) {
      console.error('Failed to toggle test mode', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect this Gmail account?')) return;
    setLoading(true);
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error('Failed to disconnect', err);
    } finally {
      setLoading(false);
    }
  };

  const isConnected = Boolean(account?.isConnected && account?.email);
  const isTestMode = Boolean(account?.isTestMode);
  const sentToday = account?.quotaUsedToday || 0;
  const limitToday = account?.dailyQuotaLimit || 500;
  const percentUsed = Math.min(Math.round((sentToday / limitToday) * 100), 100);

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 shadow-xl backdrop-blur-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: Account info */}
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
              isConnected
                ? isTestMode
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
            }`}
          >
            <Mail className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-white">Gmail Integration</h2>
              {isConnected ? (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    isTestMode
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isTestMode ? 'Preview / Test Mode' : 'Connected'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-300 border border-rose-500/30">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Not Connected
                </span>
              )}
            </div>

            <p className="text-sm text-slate-400 mt-0.5">
              {isConnected ? (
                <span>
                  Active Sender: <strong className="text-slate-200">{account?.email}</strong>
                </span>
              ) : (
                'Connect your personal Gmail with OAuth 2.0 to send emails & track replies'
              )}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {!isConnected ? (
            <>
              <button
                onClick={handleConnectGmail}
                disabled={loading}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.98]"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                Connect Gmail
              </button>

              <button
                onClick={handleToggleTestMode}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-sm font-medium rounded-xl transition"
                title="Test all features immediately with preview data"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                Preview Mode
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleDisconnect}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-rose-950/40 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-800/50 text-xs font-medium rounded-xl transition"
              >
                <Power className="w-3.5 h-3.5" />
                Disconnect
              </button>
            </>
          )}

          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 text-xs font-medium rounded-xl border border-slate-700 transition"
            title="View Google Cloud & OAuth instructions"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            Setup Guide
          </button>
        </div>
      </div>

      {/* Quota bar if connected */}
      {isConnected && (
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Gmail Daily Sending Limit:</span>
            <span className="font-semibold text-slate-200">
              {sentToday} / {limitToday} emails sent today ({limitToday - sentToday} remaining)
            </span>
          </div>

          <div className="w-full sm:w-48 bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-700">
            <div
              className={`h-full transition-all duration-500 ${
                percentUsed > 80 ? 'bg-rose-500' : percentUsed > 50 ? 'bg-amber-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${Math.max(percentUsed, 4)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
