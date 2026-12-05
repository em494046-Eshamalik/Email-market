'use client';

import React, { useState } from 'react';
import { HelpCircle, Copy, Check, ExternalLink, X, Shield, Database, Key } from 'lucide-react';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SetupGuideModal: React.FC<SetupGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [redirectUri, setRedirectUri] = useState('http://localhost:3000/api/auth/callback/google');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setRedirectUri(`${window.location.origin}/api/auth/callback/google`);
    }
  }, []);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative text-slate-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Google Cloud & Gmail API Setup Guide</h3>
            <p className="text-xs text-slate-400">Step-by-step instructions to connect your personal Gmail</p>
          </div>
        </div>

        <div className="space-y-6 text-xs text-slate-300">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-semibold text-white text-sm mb-1.5 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">1</span>
              Create Google Cloud Project & Enable Gmail API
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-slate-300 ml-1">
              <li>
                Open the{' '}
                <a
                  href="https://console.cloud.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-400 underline inline-flex items-center gap-0.5"
                >
                  Google Cloud Console <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>Create a new project (e.g., <strong>"AI Email Outreach"</strong>).</li>
              <li>
                Go to <strong>APIs & Services &gt; Library</strong>, search for <strong>Gmail API</strong>, and click <strong>Enable</strong>.
              </li>
            </ol>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-semibold text-white text-sm mb-1.5 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">2</span>
              Configure OAuth Consent Screen
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-slate-300 ml-1">
              <li>Go to <strong>APIs & Services &gt; OAuth consent screen</strong>.</li>
              <li>Select User Type: <strong>External</strong> and click Create.</li>
              <li>Provide App name (e.g. <em>Email Outreach Tool</em>) and your support email.</li>
              <li>
                Under <strong>Test users</strong>, add your personal Gmail address (e.g. <em>yourname@gmail.com</em>). This allows you to authenticate immediately in development.
              </li>
            </ol>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-semibold text-white text-sm mb-1.5 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">3</span>
              Create OAuth 2.0 Client ID Credentials
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-300 ml-1">
              <li>Go to <strong>APIs & Services &gt; Credentials</strong> &gt; <strong>Create Credentials &gt; OAuth client ID</strong>.</li>
              <li>Application type: <strong>Web application</strong>.</li>
              <li>
                Under <strong>Authorized redirect URIs</strong>, add this exact URI:
                <div className="mt-1.5 flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-700">
                  <code className="text-indigo-300 font-mono text-[11px] flex-1 truncate">{redirectUri}</code>
                  <button
                    onClick={() => handleCopy(redirectUri, 'uri')}
                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[11px] font-medium flex items-center gap-1 transition"
                  >
                    {copied === 'uri' ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                    {copied === 'uri' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </li>
              <li>Click <strong>Create</strong> and copy your <strong>Client ID</strong> and <strong>Client Secret</strong>.</li>
            </ol>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <h4 className="font-semibold text-white text-sm mb-1.5 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">4</span>
              Update your .env File
            </h4>
            <p className="mb-2 text-slate-400">
              Paste your credentials into the <code className="text-indigo-300 font-mono">.env</code> file in your project folder:
            </p>
            <pre className="p-3 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-200 overflow-x-auto leading-relaxed">
{`GOOGLE_CLIENT_ID="your_client_id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your_client_secret"
GOOGLE_REDIRECT_URI="${redirectUri}"
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/email_outreach?schema=public"
GEMINI_API_KEY=""`}
            </pre>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition"
          >
            Got it, Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
