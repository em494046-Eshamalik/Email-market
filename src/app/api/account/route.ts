import { NextResponse } from 'next/server';
import { getConnectedAccount, disconnectAccount, getSentEmails } from '@/lib/db';
import { AccountInfo } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const acc = await getConnectedAccount();
    const sentEmails = await getSentEmails();

    // Calculate emails sent today (Gmail daily quota tracker)
    const today = new Date().toISOString().slice(0, 10);
    const sentToday = sentEmails.filter(
      (s) => s.status === 'SENT' && s.sentAt && s.sentAt.startsWith(today)
    ).length;

    const data: AccountInfo = {
      email: acc.email || null,
      isConnected: Boolean(acc.isConnected && acc.email),
      isTestMode: Boolean(acc.isTestMode),
      lastConnected: acc.lastConnected || undefined,
      quotaUsedToday: sentToday,
      dailyQuotaLimit: 500, // standard Gmail individual limit
    };

    return NextResponse.json({
      success: true,
      account: data,
      googleConfigured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await disconnectAccount();
    return NextResponse.json({ success: true, message: 'Account disconnected successfully' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
