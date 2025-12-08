# Design: ICS Calendar Sync MVP

## Context
This is a greenfield implementation of an ICS calendar management system. The primary constraint is maintaining iCalendar format compliance to ensure compatibility with iOS Calendar, Google Calendar, and Outlook. The system must support automatic polling by calendar apps (15-minute intervals for iOS, real-time for Google Calendar).

**Stakeholders**:
- Admins: Need intuitive web interface for event management
- End Users: Require seamless native calendar app integration
- Calendar Apps: Expect RFC 5545 compliant iCalendar format

## Goals / Non-Goals

**Goals**:
- 100% iCalendar format compliance (RFC 5545)
- Sub-2-minute admin workflow for publishing calendars
- Cross-platform calendar app compatibility
- Responsive design for mobile and desktop admin access
- Simple deployment to free/low-cost hosting

**Non-Goals** (post-MVP):
- Multi-admin authentication system
- Multiple independent calendars per admin
- Advanced recurring event rules (complex RRULE patterns)
- Automatic timezone detection
- Real-time push notifications to subscribers

## Decisions

### Decision 1: Frontend-First Architecture with Optional Backend
**Choice**: Implement core functionality in React with static JSON storage, provide optional backend for production deployments

**Rationale**:
- Faster MVP iteration with minimal infrastructure
- Frontend-only deployment to Vercel/Netlify is free and simple
- JSON file storage sufficient for MVP scale (<100 events)
- Backend can be added later without frontend changes

**Alternatives Considered**:
- Full-stack from start: Adds complexity and deployment dependencies
- Pure static site: Cannot generate dynamic ICS endpoints or update events
- Serverless functions: Good middle ground but slightly more complex setup

### Decision 2: ics Library for ICS Generation
**Choice**: Use `ics` npm package for generating iCalendar format

**Rationale**:
- Battle-tested library with RFC 5545 compliance
- Handles edge cases (timezones, special characters, line folding)
- Active maintenance and good documentation

**Alternatives Considered**:
- Manual ICS string generation: Error-prone, high risk of format violations
- ical.js: More complex API, steeper learning curve
- Custom format builder: Reinventing the wheel

### Decision 3: FullCalendar React for Preview
**Choice**: Use `@fullcalendar/react` for visual calendar preview

**Rationale**:
- Industry-standard calendar UI component
- Responsive and accessible out of the box
- Supports drag-and-drop event editing
- Familiar UX for admins

**Alternatives Considered**:
- Custom calendar component: Significant development time
- Simple list view: Poor UX for date-based navigation
- react-big-calendar: Less feature-rich, similar complexity

### Decision 4: Unique ID Generation with Nanoid
**Choice**: Generate unique public link IDs using `nanoid` (URL-safe, 21 characters)

**Rationale**:
- Cryptographically secure random IDs
- URL-safe character set
- Collision-resistant with 21-character length
- No database dependencies for ID generation

**Format**: `/public/ics/[nanoid].ics`

**Alternatives Considered**:
- UUIDs: Longer, less URL-friendly
- Sequential IDs: Predictable, security risk
- Hash-based IDs: Requires consistent input, less flexible

### Decision 5: UTC Storage with Client-Side Timezone Handling
**Choice**: Store all event times in UTC, rely on calendar apps for local timezone display

**Rationale**:
- Avoids timezone conversion bugs
- Calendar apps natively handle timezone display
- Simplifies admin interface
- Standard practice for iCalendar format

**Alternatives Considered**:
- Store in admin's timezone: Breaks for international users
- Per-event timezone: Complex UI, error-prone
- Timezone auto-detection: Outside MVP scope

## Data Model

### Event Schema
```typescript
interface CalendarEvent {
  id: string;              // nanoid (21 chars)
  uid: string;             // RFC 5545 UID (domain-based: event-{id}@yourapp.com)
  title: string;           // SUMMARY
  start: string;           // DTSTART (ISO 8601 UTC)
  end: string;             // DTEND (ISO 8601 UTC)
  location?: string;       // LOCATION
  description?: string;    // DESCRIPTION
  status: 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED';
  created: string;         // CREATED (ISO 8601 UTC)
  lastModified: string;    // LAST-MODIFIED (ISO 8601 UTC)
}
```

### Public Link Schema
```typescript
interface PublicLink {
  id: string;              // nanoid (21 chars)
  name: string;            // Admin-friendly name
  created: string;         // Creation timestamp
  lastAccessed?: string;   // Last fetch timestamp
  active: boolean;         // Enable/disable without deletion
}
```

### Storage Format (JSON)
```json
{
  "events": [
    { "id": "abc123...", "title": "Team Meeting", ... }
  ],
  "links": [
    { "id": "xyz789...", "name": "Public Calendar", ... }
  ],
  "metadata": {
    "calendarName": "My Calendar",
    "calendarDescription": "Shared events calendar",
    "version": "1.0"
  }
}
```

## API Design

### Public ICS Endpoint
**Route**: `GET /public/ics/:linkId.ics`

**Response Headers**:
```
Content-Type: text/calendar; charset=utf-8
Cache-Control: max-age=300, public
Access-Control-Allow-Origin: *
Content-Disposition: inline; filename="calendar.ics"
```

**Response Body** (iCalendar format):
```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//ICS Auto-Sync//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:My Calendar
X-WR-CALDESC:Shared events calendar
BEGIN:VEVENT
UID:event-abc123@yourapp.com
DTSTAMP:20251207T120000Z
DTSTART:20251215T140000Z
DTEND:20251215T160000Z
SUMMARY:Team Meeting
LOCATION:Conference Room A
DESCRIPTION:Monthly team sync
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR
```

**Error Responses**:
- `404`: Link ID not found or inactive
- `500`: ICS generation error (with fallback empty calendar)

## Component Architecture

### Frontend Components
```
src/
├── components/
│   ├── admin/
│   │   ├── FileUploader.tsx      # Drag-and-drop ICS upload
│   │   ├── EventTable.tsx        # Sortable table with inline editing
│   │   ├── EventForm.tsx         # Add/edit event modal
│   │   ├── CalendarView.tsx      # FullCalendar preview
│   │   └── LinkManager.tsx       # Generate/manage public links
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── icsParser.ts              # Parse uploaded ICS files
│   ├── icsGenerator.ts           # Generate ICS from events
│   ├── eventStore.ts             # Local state management
│   └── api.ts                    # Backend API calls (if enabled)
└── pages/
    ├── Admin.tsx                 # Main admin dashboard
    └── PublicICS.tsx             # Public ICS endpoint handler
```

### State Management
**Choice**: React Context API + useReducer for MVP

**State Structure**:
```typescript
interface AppState {
  events: CalendarEvent[];
  links: PublicLink[];
  metadata: CalendarMetadata;
  ui: {
    selectedEvent: string | null;
    viewMode: 'table' | 'calendar';
    isUploading: boolean;
  };
}
```

## ICS Format Compliance

### Required Fields per RFC 5545
**VCALENDAR**:
- `VERSION:2.0` (mandatory)
- `PRODID` (identifies the product)
- `CALSCALE:GREGORIAN` (calendar system)
- `METHOD:PUBLISH` (read-only calendar)

**VEVENT**:
- `UID` (unique identifier, must be globally unique)
- `DTSTAMP` (timestamp of creation/modification)
- `DTSTART` (event start time)
- `SUMMARY` (event title)

**Optional but Recommended**:
- `DTEND` or `DURATION` (event duration)
- `LOCATION`, `DESCRIPTION`, `STATUS`
- `CREATED`, `LAST-MODIFIED` (audit trail)
- `X-WR-CALNAME`, `X-WR-CALDESC` (calendar name/description)

### Line Folding Rules
Lines longer than 75 octets must be folded:
```
DESCRIPTION:This is a very long description that exceeds the 75 character
  limit and must be folded according to RFC 5545 rules
```

The `ics` library handles this automatically.

### UID Format
**Pattern**: `event-{nanoid}@{domain}`
**Example**: `event-abc123xyz@ics-calendar.app`

This ensures global uniqueness across all calendar systems.

## Risks / Trade-offs

### Risk 1: ICS Format Validation
**Risk**: Generated ICS files may fail to parse in some calendar apps
**Mitigation**:
- Use `ics` library validation before serving
- Test with iOS Calendar, Google Calendar, Outlook
- Implement format testing in CI/CD

### Risk 2: Sync Delay Expectations
**Risk**: Users expect instant updates, but calendar apps poll every 15 minutes
**Mitigation**:
- Document sync intervals in admin UI
- Add "last updated" timestamp to public links
- Consider push notifications post-MVP

### Risk 3: Link Abuse / Rate Limiting
**Risk**: Public ICS endpoints could be scraped or abused
**Mitigation**:
- MVP: Accept risk (free tier limits on hosting platform)
- Post-MVP: Add rate limiting, IP-based throttling
- Consider optional password protection for links

### Risk 4: Timezone Confusion
**Risk**: UTC-only storage may confuse admins in different timezones
**Mitigation**:
- Clear timezone indicator in event form ("All times in UTC")
- Show local time alongside UTC in preview
- Post-MVP: Add timezone selector

### Trade-off: Frontend-Only vs Full-Stack
**Chosen**: Frontend-first with optional backend
**Gain**: Faster MVP, simpler deployment, lower costs
**Loss**: Limited scalability, less flexibility for complex features

## Migration Plan

### Initial Deployment
1. Deploy React frontend to Vercel/Netlify
2. Configure environment variables for public URL
3. Test ICS endpoint with iOS/Google Calendar
4. Monitor error rates and sync behavior

### Adding Backend (Post-MVP)
1. Implement Node.js/Express backend with same API contract
2. Migrate JSON storage to SQLite/PostgreSQL
3. Add authentication middleware
4. Deploy backend to Railway/Render
5. Update frontend API base URL
6. Zero-downtime migration: run both for 1 week, then cutover

### Rollback Plan
If critical issues arise:
1. Serve static fallback ICS file (empty calendar)
2. Display maintenance message in admin UI
3. Restore from JSON backup (stored in git)
4. Redeploy previous version via Vercel/Netlify rollback

## Open Questions

1. **Authentication**: Should MVP include password protection or launch with no auth?
   - **Decision Needed By**: Before implementation starts
   - **Leaning Towards**: Simple password (hardcoded in env) for MVP

2. **Multiple Calendars**: Should admins manage multiple independent calendars?
   - **Decision Needed By**: Before data model finalization
   - **Leaning Towards**: Single calendar for MVP, add multi-calendar post-MVP

3. **Recurring Events**: How complex should recurring event support be?
   - **Decision Needed By**: Before event form implementation
   - **Leaning Towards**: Simple daily/weekly/monthly only, no RRULE customization

4. **Link Revocation**: Should revoking a link immediately return 404 or display a "calendar unavailable" message?
   - **Decision Needed By**: Before public endpoint implementation
   - **Leaning Towards**: Return empty calendar with `X-WR-CALDESC:Calendar no longer available`

5. **Event Validation**: Should we prevent overlapping events or allow admins full freedom?
   - **Decision Needed By**: Before event CRUD implementation
   - **Leaning Towards**: No validation, trust admin judgment

## Performance Targets

- **Admin Dashboard Load**: < 2 seconds on 3G
- **ICS Upload Parse**: < 500ms for 100 events
- **Public ICS Generation**: < 200ms
- **Calendar Preview Render**: < 1 second for 100 events
- **Link Generation**: < 100ms

## Security Considerations

### MVP Security Measures
- Public links use cryptographically secure random IDs (nanoid)
- No sensitive data in URLs (no user info, email addresses)
- CORS headers allow all origins (required for calendar apps)
- Input sanitization for event titles/descriptions (XSS prevention)

### Post-MVP Security Enhancements
- Optional password protection for public links
- Rate limiting on public endpoints
- Admin authentication (OAuth or simple password)
- Audit logs for event changes
- Link expiration dates

## Testing Strategy

### Manual Testing Checklist
- [ ] Upload ICS file with 10+ events
- [ ] Create new event via form
- [ ] Edit event inline in table
- [ ] Delete multiple events (bulk action)
- [ ] Generate public link
- [ ] Copy link to clipboard
- [ ] Subscribe in iOS Calendar (iPhone)
- [ ] Subscribe in Google Calendar (web + mobile)
- [ ] Subscribe in Outlook (desktop + mobile)
- [ ] Verify auto-sync after admin edits event
- [ ] Test invalid ICS file upload (error handling)
- [ ] Test mobile responsive design

### Automated Testing (Post-MVP)
- Unit tests for ICS parser/generator
- Integration tests for API endpoints
- E2E tests with Playwright (simulate calendar subscription)
- ICS format validation tests

## Monitoring & Observability

### MVP Metrics
- Public endpoint request count
- Error rate (4xx/5xx)
- ICS generation latency
- Most accessed links

### Implementation
- Vercel Analytics (free tier)
- Console logging for errors
- Simple error boundary in React

### Post-MVP Enhancements
- Structured logging (Winston/Pino)
- Error tracking (Sentry)
- Performance monitoring (New Relic/DataDog)
- User analytics (Posthog)
