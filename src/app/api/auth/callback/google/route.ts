import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForTokens } from '@/lib/gmail';
import { saveConnectedAccount } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

  if (error) {
    console.error('Google OAuth error from callback:', error);
    return NextResponse.redirect(`${appUrl}?error=${encodeURIComponent(error)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${appUrl}?error=missing_auth_code`);
  }

  try {
    const { tokens, email } = await exchangeCodeForTokens(code);

    if (!tokens.access_token || !email) {
      throw new Error('Failed to retrieve valid access token or email address');
    }

    await saveConnectedAccount({
      email,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || undefined,
      expiryDate: tokens.expiry_date || undefined,
      isTestMode: false,
    });

    console.log(`✓ Gmail successfully connected for account: ${email}`);
    return NextResponse.redirect(`${appUrl}?connected=true&email=${encodeURIComponent(email)}`);
  } catch (err: any) {
    console.error('Error exchanging Google OAuth code:', err);
    return NextResponse.redirect(`${appUrl}?error=${encodeURIComponent(err.message || 'Failed to exchange token')}`);
  }
}
