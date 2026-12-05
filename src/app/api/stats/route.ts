import { NextResponse } from 'next/server';
import { getDashboardStats, getSentEmails, getReplies } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await getDashboardStats();
    const sentEmails = await getSentEmails();
    const replies = await getReplies();

    return NextResponse.json({
      success: true,
      stats,
      recentActivity: sentEmails.slice(0, 50),
      recentReplies: replies.slice(0, 50),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
