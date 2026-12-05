import { NextRequest, NextResponse } from 'next/server';
import { getConnectedAccount, getSentEmails, saveReply, getReplies } from '@/lib/db';
import { getAuthenticatedGmailClient, extractBodyFromMessage } from '@/lib/gmail';
import { classifyEmailReply } from '@/lib/classifier';
import { EmailReply } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const account = await getConnectedAccount();
    if (!account || !account.isConnected) {
      return NextResponse.json(
        { success: false, error: 'Gmail account not connected' },
        { status: 400 }
      );
    }

    const sentEmails = await getSentEmails();
    const existingReplies = await getReplies();
    const existingThreadIds = new Set(existingReplies.map((r) => r.threadId));

    const newlyClassified: EmailReply[] = [];
    let positiveRepliesCount = 0;

    if (account.isTestMode) {
      // In Test / Preview Mode: generate realistic prospect replies for sent emails
      const sentWithoutReplies = sentEmails.filter(
        (s) => s.status === 'SENT' && !existingThreadIds.has(s.threadId || '')
      );

      const mockResponses = [
        {
          classification: 'INTERESTED',
          subject: 'Re: Quick question regarding growth',
          body: "Hi! Thanks for reaching out. Yes, we are actually looking to revamp our cold outreach system this quarter. Could you send over a deck or let me know when you're free for a 15-minute call next Tuesday?",
          snippet: "Yes, we are actually looking to revamp our cold outreach system this quarter...",
          confidence: 0.96,
          reasoning: 'Prospect expressed active buying interest and requested a meeting call next Tuesday.',
        },
        {
          classification: 'NEEDS_REVIEW',
          subject: 'Automatic reply: Out of office',
          body: 'Hello, I am out of the office on annual leave until November 4th with limited access to email. For urgent inquiries, please contact sarah@company.com.',
          snippet: 'Hello, I am out of the office on annual leave until November 4th...',
          confidence: 0.94,
          reasoning: 'Standard out of office auto-responder detected.',
        },
        {
          classification: 'NOT_INTERESTED',
          subject: 'Re: Cold outreach',
          body: 'Please remove our domain from your mailing list. We are not interested in external services at this time. Thanks.',
          snippet: 'Please remove our domain from your mailing list...',
          confidence: 0.98,
          reasoning: 'Explicit opt-out request from prospect.',
        },
      ];

      // Pick up to 2 prospects to reply
      const targets = sentWithoutReplies.slice(0, 2);
      for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        const template = mockResponses[i % mockResponses.length];
        const replyId = `mock_reply_${Date.now()}_${i}`;

        const replyObj: EmailReply = {
          id: replyId,
          threadId: target.threadId || `thread_${replyId}`,
          senderEmail: target.recipientEmail,
          senderName: target.contactName || 'Prospect Lead',
          subject: template.subject,
          snippet: template.snippet,
          fullBody: template.body,
          classification: template.classification as any,
          confidence: template.confidence,
          reasoning: template.reasoning,
          receivedAt: new Date().toISOString(),
          isRead: false,
        };

        await saveReply(replyObj);
        newlyClassified.push(replyObj);
        if (replyObj.classification === 'INTERESTED') {
          positiveRepliesCount++;
        }
      }
    } else {
      // Live Gmail API reply detection
      if (!account.accessToken) {
        return NextResponse.json(
          { success: false, error: 'Access token missing or expired' },
          { status: 401 }
        );
      }

      const gmail = getAuthenticatedGmailClient(account.accessToken, account.refreshToken || undefined);

      // Check threads from sent emails
      const threadsToCheck = Array.from(
        new Set(sentEmails.map((s) => s.threadId).filter(Boolean))
      ).slice(0, 20); // check last 20 threads

      for (const threadId of threadsToCheck) {
        if (!threadId || existingThreadIds.has(threadId)) continue;

        try {
          const threadRes = await gmail.users.threads.get({
            userId: 'me',
            id: threadId,
            format: 'full',
          });

          const messages = threadRes.data.messages || [];
          // If thread has more than 1 message, someone replied!
          if (messages.length > 1) {
            // Find messages not sent by 'me'
            const inboundMessages = messages.filter((m: any) => {
              const headers = m.payload?.headers || [];
              const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || '';
              return !fromHeader.includes(account.email);
            });

            if (inboundMessages.length > 0) {
              const latestMsg = inboundMessages[inboundMessages.length - 1];
              const headers = latestMsg.payload?.headers || [];
              const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || '';
              const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
              const body = extractBodyFromMessage(latestMsg);

              // Classify using AI
              const classification = await classifyEmailReply(subjectHeader, body);

              const replyObj: EmailReply = {
                id: latestMsg.id || `rep_${Date.now()}`,
                threadId,
                senderEmail: fromHeader.match(/<([^>]+)>/)?.[1] || fromHeader,
                senderName: fromHeader.replace(/<[^>]+>/, '').trim(),
                subject: subjectHeader,
                snippet: latestMsg.snippet || '',
                fullBody: body,
                classification: classification.classification,
                confidence: classification.confidence,
                reasoning: classification.reasoning,
                receivedAt: new Date(Number(latestMsg.internalDate) || Date.now()).toISOString(),
                isRead: false,
              };

              await saveReply(replyObj);
              newlyClassified.push(replyObj);
              if (replyObj.classification === 'INTERESTED') {
                positiveRepliesCount++;
              }
            }
          }
        } catch (threadErr) {
          console.warn(`Error checking thread ${threadId}:`, threadErr);
        }
      }
    }

    const allReplies = await getReplies();

    return NextResponse.json({
      success: true,
      newRepliesCount: newlyClassified.length,
      positiveRepliesCount,
      newReplies: newlyClassified,
      allReplies,
    });
  } catch (err: any) {
    console.error('Check replies error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Failed to check replies' }, { status: 500 });
  }
}
