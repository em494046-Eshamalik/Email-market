import { NextResponse } from 'next/server';
import { getContacts, clearContacts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const contacts = await getContacts();
    return NextResponse.json({ success: true, contacts, count: contacts.length });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await clearContacts();
    return NextResponse.json({ success: true, message: 'All contacts cleared' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
