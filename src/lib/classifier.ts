import { GoogleGenerativeAI } from '@google/generative-ai';
import { ReplyClassification } from './types';

export interface ClassificationResult {
  classification: ReplyClassification;
  confidence: number;
  reasoning: string;
}

export async function classifyEmailReply(
  subject: string,
  body: string
): Promise<ClassificationResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() !== '') {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are an expert sales outreach assistant. Analyze this email reply received from a prospect and classify it strictly into ONE of these three categories:
1. "INTERESTED": The prospect expresses interest, asks questions about pricing/demo/details, wants to hop on a call, says yes, or is curious.
2. "NOT_INTERESTED": The prospect declines, says no, asks to unsubscribe, asks to be removed, reports spam, or is hostile.
3. "NEEDS_REVIEW": Out of office auto-reply, vacation notice, asks to contact someone else, ambiguous response, or technical bounce.

Return ONLY a valid JSON object with these exact keys:
{
  "classification": "INTERESTED" | "NOT_INTERESTED" | "NEEDS_REVIEW",
  "confidence": number between 0.0 and 1.0,
  "reasoning": "brief 1-sentence explanation"
}

EMAIL SUBJECT: ${subject}
EMAIL BODY:
${body.slice(0, 2000)}`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text()?.trim() || '';

      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (['INTERESTED', 'NOT_INTERESTED', 'NEEDS_REVIEW'].includes(parsed.classification)) {
          return {
            classification: parsed.classification,
            confidence: Number(parsed.confidence) || 0.9,
            reasoning: parsed.reasoning || 'Classified via Gemini AI',
          };
        }
      }
    } catch (err) {
      console.warn('Gemini classification fallback triggered:', err);
    }
  }

  // Smart Heuristic Engine Fallback (guarantees offline/immediate functionality)
  return heuristicClassify(subject, body);
}

function heuristicClassify(subject: string, body: string): ClassificationResult {
  const combined = `${subject} ${body}`.toLowerCase();

  // Out of Office / Auto-reply / Review
  const reviewKeywords = [
    'out of office',
    'out of the office',
    'automatic reply',
    'autoreply',
    'auto-reply',
    'on leave',
    'on vacation',
    'annual leave',
    'maternity leave',
    'paternity leave',
    'no longer with the company',
    'left the company',
    'forwarded to',
    'please contact',
  ];

  for (const kw of reviewKeywords) {
    if (combined.includes(kw)) {
      return {
        classification: 'NEEDS_REVIEW',
        confidence: 0.92,
        reasoning: `Auto-responder or transition detected ("${kw}")`,
      };
    }
  }

  // Not Interested keywords
  const notInterestedKeywords = [
    'unsubscribe',
    'not interested',
    'not looking',
    'remove me',
    'remove us',
    'take me off',
    'stop emailing',
    'do not email',
    'do not contact',
    'please stop',
    'leave me alone',
    'never email',
    'mark as spam',
    'no thanks',
    'no thank you',
    'pass on this',
    'not a fit',
  ];

  for (const kw of notInterestedKeywords) {
    if (combined.includes(kw)) {
      return {
        classification: 'NOT_INTERESTED',
        confidence: 0.95,
        reasoning: `Explicit opt-out or decline detected ("${kw}")`,
      };
    }
  }

  // Interested keywords
  const interestedKeywords = [
    'interested',
    'sounds good',
    'sounds great',
    'tell me more',
    'send more details',
    'more info',
    'pricing',
    'cost',
    'rates',
    'quote',
    'schedule a call',
    'hop on a call',
    'book a time',
    'calendly',
    'free tuesday',
    'free wednesday',
    'free thursday',
    'free monday',
    'free friday',
    'free tomorrow',
    'available next week',
    'available tomorrow',
    'demo',
    'presentation',
    'let\'s chat',
    'let\'s connect',
    'call me at',
    'reach me at',
    'yes, please',
  ];

  for (const kw of interestedKeywords) {
    if (combined.includes(kw)) {
      return {
        classification: 'INTERESTED',
        confidence: 0.93,
        reasoning: `High intent buying or meeting signal detected ("${kw}")`,
      };
    }
  }

  // Default to Needs Review if ambiguous
  return {
    classification: 'NEEDS_REVIEW',
    confidence: 0.6,
    reasoning: 'Ambiguous reply message, manual review recommended',
  };
}

// AI Cold Email Polish function
export async function polishEmailDraft(
  subject: string,
  body: string,
  tone: 'persuasive' | 'friendly' | 'concise' | 'professional' = 'persuasive'
): Promise<{ subject: string; body: string }> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() !== '') {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are a world-class cold email copywriter with 45%+ open and 20%+ reply rates.
Optimize this cold email draft. Keep placeholders like {{Contact Name}}, {{Business Name}} intact!
Tone requested: ${tone}

Return ONLY a valid JSON object:
{
  "subject": "optimized catchy subject line with optional {{Business Name}}",
  "body": "optimized email body (short paragraphs, strong hook, clear 1-sentence value prop, low friction call to action)"
}

ORIGINAL SUBJECT: ${subject}
ORIGINAL BODY:
${body}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text()?.trim() || '';
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (parsed.subject && parsed.body) {
          return { subject: parsed.subject, body: parsed.body };
        }
      }
    } catch (err) {
      console.warn('AI email polish failed, returning original:', err);
    }
  }

  // Fallback enhancement if no API key
  return {
    subject: subject || 'Quick question regarding {{Business Name}}',
    body: body || `Hi {{Contact Name}},\n\nI came across {{Business Name}} and noticed the great work you're doing. We help companies like yours scale outreach and save 15+ hours each week.\n\nWould you be open to a quick 5-minute chat this Thursday?\n\nBest regards,\n[Your Name]`,
  };
}
