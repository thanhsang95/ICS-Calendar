# Project Context

## Purpose
ICS Calendar Sync App enables admins to manage calendar events through a web interface and generate public ICS links that users can subscribe to via native calendar apps (iOS Calendar, Google Calendar, Outlook) for automatic syncing.

**Target Users**:
- **Admins**: Manage events, upload ICS files, generate public links
- **End Users**: Subscribe to calendar via read-only ICS links with auto-sync

## Tech Stack

### Frontend
- **Framework**: React 18 + Vite
- **UI Library**: shadcn/ui + Tailwind CSS
- **State Management**: React Context API + useReducer
- **Calendar UI**: FullCalendar React
- **File Upload**: react-dropzone
- **Icons**: lucide-react
- **ICS Library**: ics (parse and generate iCalendar format)
- **Unique IDs**: nanoid

### Backend (Optional for MVP)
- **Runtime**: Node.js + Express or ASP.NET Core
- **Database**: JSON file storage (MVP) → SQLite/PostgreSQL (post-MVP)
- **Deployment**: Vercel/Netlify (frontend), Railway/Render (backend)

### Key Libraries
```json
{
  "ics": "RFC 5545 compliant iCalendar generation",
  "@fullcalendar/react": "Visual calendar component",
  "react-dropzone": "Drag-and-drop file uploads",
  "lucide-react": "Icon library",
  "nanoid": "Cryptographically secure unique ID generation"
}
```

## Project Conventions

### Code Style
- **Language**: TypeScript with strict mode enabled
- **Naming**:
  - Components: PascalCase (e.g., `EventTable.tsx`, `LinkManager.tsx`)
  - Functions: camelCase (e.g., `parseIcsFile`, `generatePublicLink`)
  - Constants: UPPER_SNAKE_CASE (e.g., `MAX_EVENT_TITLE_LENGTH`)
- **Formatting**: Prettier with default settings
- **Linting**: ESLint with React and TypeScript rules

### File Organization
```
src/
├── components/
│   ├── admin/          # Admin dashboard components
│   │   ├── FileUploader.tsx
│   │   ├── EventTable.tsx
│   │   ├── EventForm.tsx
│   │   ├── CalendarView.tsx
│   │   └── LinkManager.tsx
│   └── ui/             # shadcn/ui reusable components
├── lib/
│   ├── icsParser.ts    # ICS file parsing logic
│   ├── icsGenerator.ts # ICS file generation logic
│   ├── eventStore.ts   # State management
│   └── api.ts          # Backend API calls (if enabled)
└── pages/
    ├── Admin.tsx       # Main admin dashboard
    └── PublicICS.tsx   # Public ICS endpoint handler
```

### Architecture Patterns

#### Component Structure
- **Presentational vs Container**: Separate UI components from logic
- **Composition over Inheritance**: Use component composition
- **Single Responsibility**: Each component has one clear purpose

#### State Management
- **Global State**: React Context API for events, links, metadata
- **Local State**: useState for component-specific UI state
- **Persistence**: Auto-save to localStorage on every state change

#### Data Flow
```
User Action → Reducer Action → State Update → LocalStorage → UI Re-render
```

#### ICS Format Compliance
- All ICS generation must comply with RFC 5545
- Use `ics` library for validation and formatting
- Store times in UTC, rely on calendar apps for timezone conversion
- Generate globally unique UIDs: `event-{nanoid}@{domain}`

### Testing Strategy

#### Manual Testing (MVP)
- Test with real calendar apps (iOS Calendar, Google Calendar, Outlook)
- Verify ICS format compliance with online validators
- Test responsive design on mobile/tablet/desktop
- Test edge cases (empty calendar, 100+ events, special characters)

#### Automated Testing (Post-MVP)
- **Unit Tests**: Jest + React Testing Library for component logic
- **Integration Tests**: Test state management and data flow
- **E2E Tests**: Playwright for calendar subscription workflows
- **ICS Validation Tests**: Automated RFC 5545 compliance checks

### Git Workflow
- **Branching**: Feature branches from `main` (e.g., `feature/event-crud`, `feature/ics-endpoint`)
- **Commits**: Conventional Commits format (e.g., `feat: add event table`, `fix: ICS generation bug`)
- **Pull Requests**: Require manual testing checklist before merge
- **Deployment**: Automatic deployment to Vercel/Netlify on merge to `main`

## Domain Context

### iCalendar Format (RFC 5545)
- **VCALENDAR**: Top-level container with VERSION:2.0, PRODID, CALSCALE, METHOD
- **VEVENT**: Event entries with required fields (UID, DTSTAMP, DTSTART, SUMMARY)
- **Line Folding**: Lines >75 characters must be folded with leading space
- **Special Characters**: Commas, semicolons, newlines must be escaped
- **UID Format**: `event-{uniqueId}@{domain}` for global uniqueness

### Calendar App Sync Behavior
- **iOS Calendar**: Polls subscribed ICS URLs every 15 minutes
- **Google Calendar**: Real-time change detection and sync
- **Outlook**: Automatic periodic updates
- **Cache Headers**: `Cache-Control: max-age=300` (5 minutes) balances freshness and server load

### Public Link Security
- **Link IDs**: 21-character nanoid (cryptographically secure, URL-safe)
- **Link Access**: Read-only, no authentication required (MVP)
- **Link Lifecycle**: Active (returns events), Inactive (returns empty calendar), Revoked (404)

## Important Constraints

### MVP Limitations
- **No Authentication**: Admin dashboard has no password protection (add post-MVP)
- **Single Calendar**: One shared calendar per deployment (no multi-calendar support)
- **Simple Recurring Events**: Display RRULE but don't expand (MVP shows recurring events as-is)
- **No Timezone Selection**: All events stored in UTC (calendar apps handle local display)
- **Frontend-Only Storage**: JSON localStorage (migrate to backend post-MVP)

### Performance Targets
- **Admin Dashboard Load**: < 2 seconds on 3G
- **ICS Upload Parse**: < 500ms for 100 events
- **Public ICS Generation**: < 200ms
- **Calendar Preview Render**: < 1 second for 100 events

### Scalability Limits (MVP)
- **Events**: Optimized for < 500 events (beyond this, consider backend + database)
- **Concurrent Users**: Limited by frontend hosting (Vercel free tier: sufficient for MVP)
- **Storage**: Browser localStorage (~5MB limit)

## External Dependencies

### Third-Party Services
- **Vercel/Netlify**: Frontend hosting with automatic HTTPS and CDN
- **Railway/Render**: Backend hosting (post-MVP)
- **Calendar Apps**: iOS Calendar, Google Calendar, Outlook (user devices)

### Critical APIs
- **ICS Library**: `ics` npm package for RFC 5545 compliance
- **FullCalendar**: `@fullcalendar/react` for visual calendar rendering
- **Clipboard API**: Browser native API for copy-to-clipboard functionality

### Standards Compliance
- **RFC 5545**: iCalendar format specification (mandatory)
- **WCAG 2.1 AA**: Accessibility guidelines (best effort for MVP)
- **CORS**: Open CORS headers required for calendar app access

## Success Metrics
- **Admin Efficiency**: Publish calendar link in < 2 minutes
- **Subscription Success**: 100% success rate across iOS/Android/Google Calendar
- **Sync Speed**: Updates visible within 15 minutes of admin changes
- **Uptime**: 99.9% for public ICS endpoints (Vercel/Netlify SLA)

## Known Issues & Future Work

### MVP Known Limitations
1. No admin authentication (easy to add post-MVP)
2. Single calendar only (requires multi-tenant architecture for multiple calendars)
3. Limited recurring event support (display only, no RRULE expansion)
4. Frontend-only storage (migrate to backend for scalability)
5. No rate limiting on public endpoints (accept risk for MVP)

### Post-MVP Roadmap
1. **Authentication**: Simple password or OAuth for admin access
2. **Multiple Calendars**: Support multiple independent calendars per admin
3. **Advanced Recurring Rules**: Full RRULE customization and expansion
4. **Timezone Auto-Detection**: Intelligent timezone selection based on admin location
5. **Backend Migration**: Node.js/Express with SQLite/PostgreSQL for production scalability
6. **Link Analytics**: Detailed usage metrics (unique subscribers, access patterns)
7. **Link Expiration**: Time-limited public links with automatic expiration
8. **Push Notifications**: Optional real-time notifications to subscribers (via webhooks)

## Development Setup

### Prerequisites
- Node.js 18+ and npm
- Git
- Code editor (VS Code recommended)

### Quick Start
```bash
# Clone repository
git clone <repo-url>
cd icsViewer

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables
```bash
# .env
VITE_PUBLIC_URL=http://localhost:5173  # For local dev
VITE_DOMAIN=ics-calendar.app           # For UID generation
```

### Deployment
```bash
# Deploy to Vercel (recommended for MVP)
vercel deploy --prod

# Deploy to Netlify
netlify deploy --prod
```

## Contact & Support
- **Repository**: [GitHub URL]
- **Issue Tracker**: [GitHub Issues URL]
- **Documentation**: See README.md for detailed setup and usage instructions
