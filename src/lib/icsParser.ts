import { nanoid } from 'nanoid';
import type { CalendarEvent, ICSParseResult, CalendarMetadata } from '../types';

/**
 * Parse ICS file content and extract events
 * @param icsContent - Raw ICS file content as string
 * @param domain - Domain for UID generation
 * @returns Parse result with events or error
 */
export function parseICSFile(
  icsContent: string,
  domain: string
): ICSParseResult {
  try {
    // Validate basic ICS structure
    if (!icsContent.includes('BEGIN:VCALENDAR')) {
      return {
        success: false,
        error: 'Invalid ICS file: Missing VCALENDAR structure',
      };
    }

    const events: CalendarEvent[] = [];
    const metadata: Partial<CalendarMetadata> = {};

    // Extract calendar-level properties
    const calNameMatch = icsContent.match(/X-WR-CALNAME:(.*)/);
    const calDescMatch = icsContent.match(/X-WR-CALDESC:(.*)/);

    if (calNameMatch) {
      metadata.calendarName = unescapeText(calNameMatch[1].trim());
    }
    if (calDescMatch) {
      metadata.calendarDescription = unescapeText(calDescMatch[1].trim());
    }

    // Split into VEVENT blocks
    const veventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
    let match;

    while ((match = veventRegex.exec(icsContent)) !== null) {
      const eventBlock = match[1];
      const event = parseVEvent(eventBlock, domain);
      if (event) {
        events.push(event);
      }
    }

    if (events.length === 0) {
      return {
        success: false,
        error: 'No valid events found in ICS file',
      };
    }

    return {
      success: true,
      events,
      metadata,
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to parse ICS file: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Parse a single VEVENT block
 * @param eventBlock - VEVENT content
 * @param domain - Domain for UID generation
 * @returns Parsed calendar event or null
 */
function parseVEvent(eventBlock: string, domain: string): CalendarEvent | null {
  try {
    const now = new Date().toISOString();

    // Extract required fields
    const summary = extractField(eventBlock, 'SUMMARY');
    const dtstart = extractField(eventBlock, 'DTSTART');
    const dtend = extractField(eventBlock, 'DTEND');

    // DEBUG: Log extracted fields
    console.log('=== PARSING VEVENT ===');
    console.log('Event Block:', eventBlock.substring(0, 200) + '...');
    console.log('Extracted SUMMARY:', summary);
    console.log('Extracted DTSTART:', dtstart);
    console.log('Extracted DTEND:', dtend);

    if (!summary || !dtstart) {
      console.log('⚠️ Skipping event - missing required fields');
      return null; // Skip events without required fields
    }

    // Extract optional fields
    const location = extractField(eventBlock, 'LOCATION');
    const description = extractField(eventBlock, 'DESCRIPTION');
    const status = extractField(eventBlock, 'STATUS') || 'CONFIRMED';
    const created = extractField(eventBlock, 'CREATED');
    const lastModified = extractField(eventBlock, 'LAST-MODIFIED');

    // DEBUG: Log optional fields
    console.log('Extracted LOCATION:', location);
    console.log('Extracted DESCRIPTION:', description);
    console.log('Extracted STATUS:', status);

    // Extract color from location if present
    const extractedColor = location ? extractColorFromLocation(location) : undefined;

    // DEBUG: Log color extraction
    if (extractedColor) {
      console.log('Extracted COLOR:', extractedColor);
    }

    // Parse dates
    const startDate = parseICSDate(dtstart);
    let endDate = dtend ? parseICSDate(dtend) : startDate;

    if (!startDate) {
      return null; // Skip events with invalid dates
    }

    // Check if this is an all-day event (date-only format without time)
    // All-day events have VALUE=DATE or the date string is 8 characters (YYYYMMDD)
    const isAllDayEvent = dtstart.length === 8 || !dtstart.includes('T');

    // DEBUG: Log all-day event detection
    console.log('Is All-Day Event:', isAllDayEvent);
    console.log('Original DTSTART:', dtstart);
    console.log('Original DTEND:', dtend);

    // For all-day events, the DTEND is exclusive (next day after event)
    // We need to subtract 1 day from the end date for proper display
    if (isAllDayEvent && endDate && dtend) {
      const originalEnd = endDate;
      const endDateObj = new Date(endDate);
      // Subtract 1 day (in milliseconds)
      endDateObj.setTime(endDateObj.getTime() - 24 * 60 * 60 * 1000);
      endDate = endDateObj.toISOString();

      // DEBUG: Log date adjustment
      console.log('All-day event: Adjusted end date');
      console.log('  Before:', originalEnd);
      console.log('  After:', endDate);
    }

    // Generate new ID and UID
    const id = nanoid();
    const uid = `event-${id}@${domain}`;

    const parsedEvent = {
      id,
      uid,
      title: unescapeText(summary),
      start: startDate,
      end: endDate || startDate,
      location: location ? unescapeText(location) : undefined,
      description: description ? unescapeText(description) : undefined,
      status: validateStatus(status),
      color: extractedColor,
      created: created ? parseICSDate(created) || now : now,
      lastModified: lastModified ? parseICSDate(lastModified) || now : now,
    };

    // DEBUG: Log final parsed event
    console.log('✅ Parsed Event Object:');
    console.log('  Title:', parsedEvent.title);
    console.log('  Location:', parsedEvent.location);
    console.log('  Color:', parsedEvent.color);
    console.log('  Description:', parsedEvent.description);
    console.log('======================');

    return parsedEvent;
  } catch (error) {
    console.error('Failed to parse VEVENT:', error);
    return null;
  }
}

/**
 * Unescape special characters in ICS text fields
 * Per RFC 5545, the following characters are escaped:
 * - \\ → \
 * - \, → ,
 * - \; → ;
 * - \n → newline
 * - \N → newline
 * @param text - Escaped text from ICS file
 * @returns Unescaped text
 */
function unescapeText(text: string): string {
  return text
    .replace(/\\n/gi, '\n')   // Unescape newlines (case insensitive)
    .replace(/\\,/g, ',')      // Unescape commas
    .replace(/\\;/g, ';')      // Unescape semicolons
    .replace(/\\\\/g, '\\');   // Unescape backslashes (must be last)
}

/**
 * Extract color from location string
 * Pattern: "DD.MM: PV <color>. ..." where color is Vietnamese color name
 * Examples:
 * - "26.10: PV tím. Ds 24,2-7.15-17a" → "tím"
 * - "24.10: PV đỏ. Hc 48,1-4.9-11" → "đỏ"
 * @param location - Location string
 * @returns Extracted color or undefined
 */
function extractColorFromLocation(location: string): string | undefined {
  // Match pattern: PV <color>.
  // The color is between "PV " and "."
  const colorMatch = location.match(/PV\s+([^.]+)\./i);

  if (colorMatch && colorMatch[1]) {
    const color = colorMatch[1].trim();

    // Validate it's a known Vietnamese color (case insensitive)
    const knownColors = [
      'đỏ',      // red
      'tím',     // purple
      'xanh',    // blue/green
      'trắng',   // white
      'xanh lá', // green
      'xanh dương', // blue
      'vàng',    // yellow
      'hồng',    // pink
      'nâu',     // brown
      'đen',     // black
      'cam',     // orange
      'tím than', // dark purple
      'xám',     // gray
    ];

    // Check if extracted color matches any known color (case insensitive)
    const matchedColor = knownColors.find(
      (known) => color.toLowerCase() === known.toLowerCase()
    );

    if (matchedColor) {
      return matchedColor;
    }

    // If not in known list but follows pattern, still return it
    // This allows for flexibility with color variations
    return color;
  }

  return undefined;
}

/**
 * Extract field value from ICS content
 * Handles line folding (continuation lines starting with space/tab)
 * @param content - ICS content
 * @param fieldName - Field name to extract
 * @returns Field value or null
 */
function extractField(content: string, fieldName: string): string | null {
  // Match field with optional parameters (e.g., DTSTART;TZID=America/New_York)
  // The regex captures everything after the first colon on the line
  const regex = new RegExp(`^${fieldName}[^:\\n]*:(.*)$`, 'im');
  const match = content.match(regex);

  if (!match) return null;

  // Handle line folding (lines continuing with space or tab)
  const lines = content.split(/\r?\n/);
  let foundField = false;
  let continuedValue = '';
  let fieldLineIndex = -1;

  // Find the field line
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.match(regex)) {
      foundField = true;
      fieldLineIndex = i;
      // Extract value after the colon, handling parameters correctly
      const colonIndex = line.indexOf(':');
      if (colonIndex !== -1) {
        continuedValue = line.substring(colonIndex + 1).trim();
      }
      break;
    }
  }

  if (!foundField) return null;

  // Collect continuation lines (starting with space or tab)
  for (let i = fieldLineIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    // Check if this is a continuation line
    if (line.startsWith(' ') || line.startsWith('\t')) {
      // Remove leading whitespace and append
      continuedValue += line.substring(1);
    } else {
      // Not a continuation line, we're done
      break;
    }
  }

  // Return null if empty string (treat as missing field)
  return continuedValue.trim() || null;
}

/**
 * Parse ICS date format to ISO 8601
 * Handles various ICS date formats:
 * - 20251215T140000Z (UTC)
 * - 20251215T140000 (local/floating)
 * - 20251215 (date only)
 * @param icsDate - ICS date string
 * @returns ISO 8601 date string or null
 */
function parseICSDate(icsDate: string): string | null {
  try {
    // Remove TZID parameter if present
    const dateValue = icsDate.split(':').pop()?.trim() || icsDate;

    // UTC format: 20251215T140000Z
    if (dateValue.endsWith('Z')) {
      const year = dateValue.substring(0, 4);
      const month = dateValue.substring(4, 6);
      const day = dateValue.substring(6, 8);
      const hour = dateValue.substring(9, 11);
      const minute = dateValue.substring(11, 13);
      const second = dateValue.substring(13, 15);

      return new Date(
        `${year}-${month}-${day}T${hour}:${minute}:${second}Z`
      ).toISOString();
    }

    // Local/floating format: 20251215T140000
    if (dateValue.includes('T')) {
      const year = dateValue.substring(0, 4);
      const month = dateValue.substring(4, 6);
      const day = dateValue.substring(6, 8);
      const hour = dateValue.substring(9, 11);
      const minute = dateValue.substring(11, 13);
      const second = dateValue.substring(13, 15);

      return new Date(
        `${year}-${month}-${day}T${hour}:${minute}:${second}Z`
      ).toISOString();
    }

    // Date only format: 20251215
    if (dateValue.length === 8) {
      const year = dateValue.substring(0, 4);
      const month = dateValue.substring(4, 6);
      const day = dateValue.substring(6, 8);

      return new Date(`${year}-${month}-${day}T00:00:00Z`).toISOString();
    }

    return null;
  } catch (error) {
    console.error('Failed to parse ICS date:', icsDate, error);
    return null;
  }
}

/**
 * Validate event status
 * @param status - Status string from ICS
 * @returns Valid event status
 */
function validateStatus(
  status: string
): 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED' {
  const upperStatus = status.toUpperCase();
  if (
    upperStatus === 'CONFIRMED' ||
    upperStatus === 'TENTATIVE' ||
    upperStatus === 'CANCELLED'
  ) {
    return upperStatus as 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED';
  }
  return 'CONFIRMED';
}
