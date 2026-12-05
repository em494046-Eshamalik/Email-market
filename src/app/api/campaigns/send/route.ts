import { NextRequest, NextResponse } from 'next/server';
import { getConnectedAccount, getContacts, recordSentEmail } from '@/lib/db';
import { getAuthenticatedGmailClient, buildRawEmail } from '@/lib/gmail';
import { personalizeTemplate } from '@/lib/parser';

// Sleep utility for delay / throttling
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      subjectTemplate,
      bodyTemplate,
      delaySeconds = 3,
      selectedContactIds,
    } = body;

    if (!subjectTemplate || !subjectTemplate.trim()) {
      return NextResponse.json({ success: false, error: 'Email subject is required' }, { status: 400 });
    }
    if (!bodyTemplate || !bodyTemplate.trim()) {
      return NextResponse.json({ success: false, error: 'Email message body is required' }, { status: 400 });
    }

    const account = await getConnectedAccount();
    if (!account || !account.isConnected || !account.email) {
      return NextResponse.json(
        {
          success: false,
          error: 'No connected Gmail account found. Please connect your Gmail or enable Preview Test Mode.',
        },
        { status: 400 }
      );
    }

    // Retrieve contacts
    let allContacts = await getContacts();
    let targets = allContacts.filter((c) => c.isValid && !c.isDuplicate);

    if (Array.isArray(selectedContactIds) && selectedContactIds.length > 0) {
      targets = targets.filter((c) => selectedContactIds.includes(c.id));
    }

    if (targets.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No valid contacts to send to. Please upload an Excel or CSV file first.',
        },
        { status: 400 }
      );
    }

    const isTestMode = Boolean(account.isTestMode);
    let gmailClient: any = null;

    if (!isTestMode) {
      if (!account.accessToken) {
        return NextResponse.json(
          { success: false, error: 'Access token expired or missing. Please reconnect your Gmail.' },
          { status: 401 }
        );
      }
      gmailClient = getAuthenticatedGmailClient(account.accessToken, account.refreshToken || undefined);
    }

    let sentCount = 0;
    let failedCount = 0;
    const results: any[] = [];

    // Send emails sequentially with safety throttle delay
    for (let i = 0; i < targets.length; i++) {
      const contact = targets[i];

      // Personalize message and subject
      const personalizedSubject = personalizeTemplate(subjectTemplate, contact);
      const personalizedBody = personalizeTemplate(bodyTemplate, contact);
      // Format simple newlines to HTML paragraphs/breaks if plain text
      const htmlBody = personalizedBody
        .split('\n')
        .map((p) => (p.trim() === '' ? '<br/>' : `<p style="margin:0 0 12px 0;line-height:1.5;">${p}</p>`))
        .join('');

      try {
        let messageId = '';
        let threadId = '';

        if (isTestMode) {
          // Simulate network latency and Gmail API response
          await sleep(Math.min(delaySeconds * 400, 1500));
          const mockId = Math.random().toString(36).substring(2, 12);
          messageId = `<mock-${mockId}@mail.gmail.com>`;
          threadId = `mock_thread_${mockId}`;
        } else {
          // Real Gmail API send
          const rawEmail = buildRawEmail({
            from: account.email,
            to: contact.email,
            subject: personalizedSubject,
            bodyHtml: htmlBody,
          });

          const res = await gmailClient.users.messages.send({
            userId: 'me',
            requestBody: { raw: rawEmail },
          });

          messageId = res.data.id || '';
          threadId = res.data.threadId || res.data.id || '';
        }

        // Record in DB
        await recordSentEmail({
          contactId: contact.id,
          recipientEmail: contact.email,
          contactName: contact.contactName,
          businessName: contact.businessName,
          subject: personalizedSubject,
          body: personalizedBody,
          messageId,
          threadId,
          status: 'SENT',
        });

        sentCount++;
        results.push({
          email: contact.email,
          status: 'SENT',
          threadId,
        });

        // Throttle between sends (unless it's the last email)
        if (i < targets.length - 1 && delaySeconds > 0) {
          await sleep(delaySeconds * 1000);
        }
      } catch (sendError: any) {
        console.error(`Error sending email to ${contact.email}:`, sendError);
        failedCount++;

        await recordSentEmail({
          contactId: contact.id,
          recipientEmail: contact.email,
          contactName: contact.contactName,
          businessName: contact.businessName,
          subject: personalizedSubject,
          body: personalizedBody,
          status: 'FAILED',
          errorMessage: sendError.message || 'Gmail API send failed',
        });

        results.push({
          email: contact.email,
          status: 'FAILED',
          error: sendError.message,
        });
      }
    }

    return NextResponse.json({
      success: true,
      total: targets.length,
      sentCount,
      failedCount,
      results,
    });
  } catch (err: any) {
    console.error('Batch email sending error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Campaign sending failed' }, { status: 500 });
  }
}
