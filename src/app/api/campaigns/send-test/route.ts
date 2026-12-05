import { NextRequest, NextResponse } from 'next/server';
import { getConnectedAccount, getContacts, recordSentEmail } from '@/lib/db';
import { getAuthenticatedGmailClient, buildRawEmail } from '@/lib/gmail';
import { personalizeTemplate } from '@/lib/parser';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subjectTemplate, bodyTemplate, testRecipientEmail } = body;

    const account = await getConnectedAccount();
    if (!account || !account.isConnected || !account.email) {
      return NextResponse.json(
        { success: false, error: 'No connected Gmail account found.' },
        { status: 400 }
      );
    }

    const recipient = testRecipientEmail || account.email;

    // Pick first contact from uploaded contacts for realistic sample data
    const contacts = await getContacts();
    const sampleContact = contacts.find((c) => c.isValid && !c.isDuplicate) || {
      email: recipient,
      contactName: 'Sample Lead',
      businessName: 'Acme Corporation',
    };

    const personalizedSubject = `[TEST PREVIEW] ${personalizeTemplate(subjectTemplate, sampleContact)}`;
    const personalizedBody = personalizeTemplate(bodyTemplate, sampleContact);
    const htmlBody = `
      <div style="background-color:#eff6ff;border:1px solid #93c5fd;padding:12px 16px;border-radius:8px;margin-bottom:16px;font-family:sans-serif;font-size:13px;color:#1e40af;">
        <strong>⚡ This is a Test Preview Email sent from your AI Email Outreach Tool</strong><br/>
        Simulated Lead: ${sampleContact.contactName || 'N/A'} (${sampleContact.businessName || 'N/A'})
      </div>
      ${personalizedBody
        .split('\n')
        .map((p) => (p.trim() === '' ? '<br/>' : `<p style="margin:0 0 12px 0;line-height:1.5;font-family:sans-serif;">${p}</p>`))
        .join('')}
    `;

    if (account.isTestMode) {
      await recordSentEmail({
        recipientEmail: recipient,
        contactName: sampleContact.contactName,
        businessName: sampleContact.businessName,
        subject: personalizedSubject,
        body: personalizedBody,
        status: 'TEST',
      });

      return NextResponse.json({
        success: true,
        message: `Preview test simulated! Sent to ${recipient} in Test Mode.`,
        recipient,
        subject: personalizedSubject,
      });
    }

    // Real Gmail Send
    if (!account.accessToken) {
      return NextResponse.json(
        { success: false, error: 'Access token missing. Please reconnect your Gmail.' },
        { status: 401 }
      );
    }

    const gmailClient = getAuthenticatedGmailClient(account.accessToken, account.refreshToken || undefined);
    const rawEmail = buildRawEmail({
      from: account.email,
      to: recipient,
      subject: personalizedSubject,
      bodyHtml: htmlBody,
    });

    const res = await gmailClient.users.messages.send({
      userId: 'me',
      requestBody: { raw: rawEmail },
    });

    await recordSentEmail({
      recipientEmail: recipient,
      contactName: sampleContact.contactName,
      businessName: sampleContact.businessName,
      subject: personalizedSubject,
      body: personalizedBody,
      messageId: res.data.id || '',
      threadId: res.data.threadId || '',
      status: 'TEST',
    });

    return NextResponse.json({
      success: true,
      message: `Test email successfully sent to ${recipient}! Check your inbox.`,
      messageId: res.data.id,
      threadId: res.data.threadId,
    });
  } catch (err: any) {
    console.error('Test email send error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Failed to send test email' }, { status: 500 });
  }
}
