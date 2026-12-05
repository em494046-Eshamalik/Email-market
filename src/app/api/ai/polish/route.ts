import { NextRequest, NextResponse } from 'next/server';
import { polishEmailDraft } from '@/lib/classifier';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject, body: emailBody, tone = 'persuasive' } = body;

    const polished = await polishEmailDraft(subject, emailBody, tone);

    return NextResponse.json({
      success: true,
      subject: polished.subject,
      body: polished.body,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
