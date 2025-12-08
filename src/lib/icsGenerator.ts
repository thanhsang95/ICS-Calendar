import type { CalendarEvent, CalendarMetadata } from '../types';

/**
 * Generate RFC 5545 compliant ICS file content
 * @param events - Array of calendar events
 * @param metadata - Calendar metadata
 * @returns ICS file content as string
 */
export function generateICSContent(
  events: CalendarEvent[],
  metadata: CalendarMetadata
): string {
  const lines: string[] = [];

  // VCALENDAR header
  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//ICS Calendar Sync//EN');
  lines.push('CALSCALE:GREGORIAN');
  lines.push('METHOD:PUBLISH');

  // Calendar name and description
  lines.push(`X-WR-CALNAME:${foldLine(escapeText(metadata.calendarName))}`);
  lines.push(
    `X-WR-CALDESC:${foldLine(escapeText(metadata.calendarDescription))}`
  );

  // Add VEVENT blocks for each event
  for (const event of events) {
    lines.push('BEGIN:VEVENT');

    // Required fields
    lines.push(`UID:${event.uid}`);
    lines.push(`DTSTAMP:${formatICSDate(event.lastModified)}`);
    lines.push(`DTSTART:${formatICSDate(event.start)}`);
    lines.push(`DTEND:${formatICSDate(event.end)}`);
    lines.push(`SUMMARY:${foldLine(escapeText(event.title))}`);

    // Optional fields
    if (event.location) {
      lines.push(`LOCATION:${foldLine(escapeText(event.location))}`);
    }

    if (event.description) {
      lines.push(`DESCRIPTION:${foldLine(escapeText(event.description))}`);
    }

    lines.push(`STATUS:${event.status}`);
    lines.push(`CREATED:${formatICSDate(event.created)}`);
    lines.push(`LAST-MODIFIED:${formatICSDate(event.lastModified)}`);

    lines.push('END:VEVENT');
  }

  // VCALENDAR footer
  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
}

/**
 * Format ISO 8601 date to ICS format (UTC)
 * @param isoDate - ISO 8601 date string
 * @returns ICS date format (20251215T140000Z)
 */
function formatICSDate(isoDate: string): string {
  const date = new Date(isoDate);

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hour = String(date.getUTCHours()).padStart(2, '0');
  const minute = String(date.getUTCMinutes()).padStart(2, '0');
  const second = String(date.getUTCSeconds()).padStart(2, '0');

  return `${year}${month}${day}T${hour}${minute}${second}Z`;
}

/**
 * Escape special characters in ICS text fields
 * Per RFC 5545:
 * - Backslash (\) → \\
 * - Comma (,) → \,
 * - Semicolon (;) → \;
 * - Newline (\n) → \n
 * @param text - Text to escape
 * @returns Escaped text
 */
function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')  // Escape backslashes first
    .replace(/,/g, '\\,')    // Escape commas
    .replace(/;/g, '\\;')    // Escape semicolons
    .replace(/\n/g, '\\n')   // Escape newlines
    .replace(/\r/g, '');     // Remove carriage returns
}

/**
 * Fold long lines per RFC 5545
 * Lines longer than 75 octets should be folded
 * Continuation lines start with a space
 * @param text - Text to fold
 * @returns Folded text with continuation markers
 */
function foldLine(text: string): string {
  const maxLength = 75;
  if (text.length <= maxLength) {
    return text;
  }

  const lines: string[] = [];
  let remaining = text;

  // First line can be full length
  lines.push(remaining.substring(0, maxLength));
  remaining = remaining.substring(maxLength);

  // Continuation lines start with space and have maxLength - 1
  while (remaining.length > 0) {
    const chunkLength = maxLength - 1; // Reserve 1 char for leading space
    lines.push(' ' + remaining.substring(0, chunkLength));
    remaining = remaining.substring(chunkLength);
  }

  return lines.join('\r\n');
}

/**
 * Generate ICS file as Blob for download
 * @param events - Array of calendar events
 * @param metadata - Calendar metadata
 * @returns Blob with ICS content
 */
export function generateICSBlob(
  events: CalendarEvent[],
  metadata: CalendarMetadata
): Blob {
  const content = generateICSContent(events, metadata);
  return new Blob([content], { type: 'text/calendar;charset=utf-8' });
}

/**
 * Download ICS file
 * @param events - Array of calendar events
 * @param metadata - Calendar metadata
 * @param filename - Filename for download
 */
export function downloadICS(
  events: CalendarEvent[],
  metadata: CalendarMetadata,
  filename: string = 'calendar.ics'
): void {
  const blob = generateICSBlob(events, metadata);
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Validate ICS content for RFC 5545 compliance
 * @param content - ICS content to validate
 * @returns Validation result
 */
export function validateICSContent(content: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check for required VCALENDAR structure
  if (!content.includes('BEGIN:VCALENDAR')) {
    errors.push('Missing BEGIN:VCALENDAR');
  }
  if (!content.includes('END:VCALENDAR')) {
    errors.push('Missing END:VCALENDAR');
  }
  if (!content.includes('VERSION:2.0')) {
    errors.push('Missing VERSION:2.0');
  }
  if (!content.includes('PRODID')) {
    errors.push('Missing PRODID');
  }

  // Check for at least one VEVENT
  if (!content.includes('BEGIN:VEVENT')) {
    errors.push('No events found (missing BEGIN:VEVENT)');
  }

  // Check for required VEVENT fields
  const veventBlocks = content.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g) || [];
  veventBlocks.forEach((block, index) => {
    if (!block.includes('UID:')) {
      errors.push(`Event ${index + 1}: Missing UID`);
    }
    if (!block.includes('DTSTAMP:')) {
      errors.push(`Event ${index + 1}: Missing DTSTAMP`);
    }
    if (!block.includes('DTSTART:')) {
      errors.push(`Event ${index + 1}: Missing DTSTART`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}
