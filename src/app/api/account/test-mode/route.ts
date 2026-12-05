import { NextRequest, NextResponse } from 'next/server';
import { saveConnectedAccount, disconnectAccount } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const enable = body.enable !== false;

    if (enable) {
      await saveConnectedAccount({
        email: body.email || 'alex.founder@growthlab.io (Preview Mode)',
        accessToken: 'mock_test_token_' + Date.now(),
        isTestMode: true,
      });

      return NextResponse.json({
        success: true,
        message: 'Preview test mode enabled. You can now test the entire outreach workflow.',
        isTestMode: true,
      });
    } else {
      await disconnectAccount();
      return NextResponse.json({
        success: true,
        message: 'Preview test mode disabled.',
        isTestMode: false,
      });
    }
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
