import { NextResponse } from 'next/server';
import { generateAuthUrl } from '@/lib/gmail';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const authUrl = generateAuthUrl();
    if (!authUrl) {
      return NextResponse.json(
        {
          error: 'Google OAuth is not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file.',
          needsConfig: true,
        },
        { status: 400 }
      );
    }

    return NextResponse.redirect(authUrl);
  } catch (error: any) {
    console.error('Google Auth redirect error:', error);
    return NextResponse.json({ error: error.message || 'Failed to initiate Google OAuth' }, { status: 500 });
  }
}
