import { NextRequest, NextResponse } from 'next/server';
import { parseFileContent } from '@/lib/parser';
import { saveContacts } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided in form data' }, { status: 400 });
    }

    const filename = file.name;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse CSV or Excel file
    const parseResult = parseFileContent(buffer, filename);

    if (parseResult.totalRows === 0) {
      return NextResponse.json(
        { success: false, error: 'The uploaded file appears to be empty or could not be read.' },
        { status: 400 }
      );
    }

    if (!parseResult.detectedColumns.email && parseResult.validCount === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Could not find a valid email column. Please ensure your file has an "Email" column with valid email addresses.',
          detectedColumns: parseResult.detectedColumns,
        },
        { status: 400 }
      );
    }

    // Save valid & non-duplicate contacts to Database
    const savedContacts = await saveContacts(parseResult.contacts);

    return NextResponse.json({
      success: true,
      parseResult,
      savedCount: parseResult.validCount,
      totalContactsInDb: savedContacts.length,
    });
  } catch (err: any) {
    console.error('File upload error:', err);
    return NextResponse.json({ success: false, error: err.message || 'File upload failed' }, { status: 500 });
  }
}
