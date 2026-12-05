import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { ParsedContact, FileParseResult } from './types';

// Regex to validate basic email format
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function parseFileContent(buffer: Buffer, filename: string): FileParseResult {
  const isCsv = filename.toLowerCase().endsWith('.csv');
  let rawRows: Record<string, any>[] = [];

  if (isCsv) {
    const csvText = buffer.toString('utf-8');
    const parsed = Papa.parse<Record<string, any>>(csvText, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
    });
    rawRows = parsed.data;
  } else {
    // Excel file (.xlsx, .xls)
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      throw new Error('Excel workbook does not contain any sheets');
    }
    const worksheet = workbook.Sheets[sheetName];
    rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });
  }

  if (rawRows.length === 0) {
    return {
      contacts: [],
      totalRows: 0,
      validCount: 0,
      duplicateCount: 0,
      invalidCount: 0,
      detectedColumns: {
        email: null,
        contactName: null,
        businessName: null,
        allColumns: [],
      },
      samplePreview: [],
    };
  }

  // Get all header keys from first row and merge with all keys across rows
  const allHeadersSet = new Set<string>();
  rawRows.forEach((row) => {
    Object.keys(row).forEach((k) => allHeadersSet.add(k.trim()));
  });
  const allColumns = Array.from(allHeadersSet);

  // Column auto-detection patterns
  const emailCol = findColumn(allColumns, rawRows, [
    /^e[-_]?mail/i,
    /recipient[-_]?email/i,
    /contact[-_]?email/i,
    /mail/i,
    /email\s*address/i,
  ], (val) => typeof val === 'string' && EMAIL_REGEX.test(val.trim()));

  const contactNameCol = findColumn(allColumns, rawRows, [
    /^(contact[-_]?name|full[-_]?name|first[-_]?name|name|person|lead[-_]?name|client[-_]?name)$/i,
    /contact/i,
    /name/i,
  ]);

  const businessNameCol = findColumn(allColumns, rawRows, [
    /^(business[-_]?name|company[-_]?name|company|business|organization|org[-_]?name|firm|account[-_]?name)$/i,
    /company/i,
    /business/i,
    /org/i,
  ]);

  const seenEmails = new Set<string>();
  const contacts: ParsedContact[] = [];
  let duplicateCount = 0;
  let invalidCount = 0;
  let validCount = 0;

  for (const row of rawRows) {
    const rawEmail = emailCol ? String(row[emailCol] || '').trim() : '';
    const normalizedEmail = rawEmail.toLowerCase();
    const contactName = contactNameCol ? String(row[contactNameCol] || '').trim() : '';
    const businessName = businessNameCol ? String(row[businessNameCol] || '').trim() : '';

    // Collect custom/extra fields
    const customFields: Record<string, string> = {};
    for (const col of allColumns) {
      if (col !== emailCol && col !== contactNameCol && col !== businessNameCol) {
        const val = row[col];
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          customFields[col] = String(val).trim();
        }
      }
    }

    const isValid = Boolean(normalizedEmail && EMAIL_REGEX.test(normalizedEmail));

    if (!isValid) {
      invalidCount++;
      contacts.push({
        email: rawEmail || '[Missing Email]',
        contactName: contactName || undefined,
        businessName: businessName || undefined,
        customFields,
        isValid: false,
        isDuplicate: false,
        status: 'FAILED',
      });
      continue;
    }

    if (seenEmails.has(normalizedEmail)) {
      duplicateCount++;
      contacts.push({
        email: normalizedEmail,
        contactName: contactName || undefined,
        businessName: businessName || undefined,
        customFields,
        isValid: true,
        isDuplicate: true,
        status: 'IDLE',
      });
      continue;
    }

    seenEmails.add(normalizedEmail);
    validCount++;
    contacts.push({
      email: normalizedEmail,
      contactName: contactName || undefined,
      businessName: businessName || undefined,
      customFields,
      isValid: true,
      isDuplicate: false,
      status: 'IDLE',
    });
  }

  return {
    contacts,
    totalRows: rawRows.length,
    validCount,
    duplicateCount,
    invalidCount,
    detectedColumns: {
      email: emailCol,
      contactName: contactNameCol,
      businessName: businessNameCol,
      allColumns,
    },
    samplePreview: contacts.filter((c) => c.isValid && !c.isDuplicate).slice(0, 5),
  };
}

function findColumn(
  columns: string[],
  rows: Record<string, any>[],
  patterns: RegExp[],
  valueTest?: (val: any) => boolean
): string | null {
  // 1. Try regex pattern match on header names
  for (const pattern of patterns) {
    const match = columns.find((c) => pattern.test(c));
    if (match) return match;
  }

  // 2. If valueTest provided, sample rows to find a column with matching values
  if (valueTest) {
    for (const col of columns) {
      const matchCount = rows.slice(0, 10).filter((r) => valueTest(r[col])).length;
      if (matchCount > 0) {
        return col;
      }
    }
  }

  return null;
}

// Personalize a text string with contact variables
export function personalizeTemplate(
  template: string,
  contact: {
    email: string;
    contactName?: string;
    businessName?: string;
    customFields?: Record<string, string>;
  }
): string {
  if (!template) return '';

  let result = template;

  const contactName = contact.contactName || 'there';
  const businessName = contact.businessName || 'your company';

  // Replace standard placeholders (case-insensitive)
  result = result.replace(/\{\{\s*contact[\s_-]?name\s*\}\}/gi, contactName);
  result = result.replace(/\{\{\s*first[\s_-]?name\s*\}\}/gi, contactName);
  result = result.replace(/\{\{\s*name\s*\}\}/gi, contactName);
  result = result.replace(/\{\{\s*business[\s_-]?name\s*\}\}/gi, businessName);
  result = result.replace(/\{\{\s*company[\s_-]?name\s*\}\}/gi, businessName);
  result = result.replace(/\{\{\s*company\s*\}\}/gi, businessName);
  result = result.replace(/\{\{\s*email\s*\}\}/gi, contact.email);

  // Replace any custom field placeholders e.g. {{Industry}}, {{Role}}
  if (contact.customFields) {
    for (const [key, value] of Object.entries(contact.customFields)) {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'gi');
      result = result.replace(regex, value);
    }
  }

  return result;
}
