# ICS Calendar Sync MVP

A web application for managing calendar events and generating public ICS links that automatically sync with iOS Calendar, Google Calendar, and Outlook.

## Features Implemented (MVP v1.0)

### ✅ Core Functionality
- **ICS File Upload**: Drag-and-drop ICS file upload with validation
- **Event Management**: Full CRUD operations (Create, Read, Update, Delete)
- **Event Table**: Sortable table view with inline actions
- **Event Form**: Modal form for adding/editing events
- **ICS Export**: Download current events as ICS file
- **Local Storage**: Automatic persistence of events and state

### ✅ Technical Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: Context API + useReducer
- **ICS Parsing**: Custom RFC 5545 compliant parser
- **Date Handling**: date-fns
- **UI Components**: lucide-react icons, react-dropzone
- **Type Safety**: Full TypeScript coverage

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
cd icsViewer

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

Built files will be in the `dist/` directory.

## Usage

### 1. Upload an ICS File
- Drag and drop an `.ics` file onto the upload area, or
- Click to browse and select an ICS file
- Events will be automatically parsed and displayed

### 2. Manage Events
- **Add Event**: Click "Add Event" button to create a new event
- **Edit Event**: Click the edit icon (✏️) on any event row
- **Delete Event**: Click the delete icon (🗑️) on any event
- **Bulk Delete**: Select multiple events with checkboxes and click "Delete Selected"
- **Sort**: Click column headers to sort by Title, Start Date, or Status

### 3. Export Events
- Click "Export ICS" to download all events as a calendar file
- The exported file is RFC 5545 compliant and works with all major calendar applications

## Project Structure

```
icsViewer/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── EventForm.tsx      # Event creation/editing modal
│   │   │   ├── EventTable.tsx     # Sortable event table
│   │   │   └── FileUploader.tsx   # ICS file upload component
│   │   └── ui/
│   │       ├── Button.tsx         # Reusable button component
│   │       └── Modal.tsx          # Modal dialog component
│   ├── lib/
│   │   ├── AppContext.tsx         # React Context + custom hooks
│   │   ├── eventStore.ts          # State management & local storage
│   │   ├── icsGenerator.ts        # RFC 5545 ICS file generation
│   │   └── icsParser.ts           # ICS file parsing
│   ├── pages/
│   │   └── Admin.tsx              # Main admin dashboard
│   ├── types/
│   │   └── index.ts               # TypeScript interfaces
│   ├── App.tsx                    # Root component
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Global styles
├── public/                        # Static assets
├── openspec/                      # OpenSpec change proposals
├── index.html                     # HTML template
├── vite.config.ts                 # Vite configuration
├── tsconfig.json                  # TypeScript configuration
├── tailwind.config.js             # Tailwind CSS configuration
└── package.json                   # Dependencies and scripts
```

## Features In Progress

### 🚧 Calendar View
- Visual calendar interface using FullCalendar React
- Month/Week/Day views
- Drag-and-drop event editing

### 🚧 Public ICS Endpoints
- Generate unique public URLs for calendar subscription
- Copy-to-clipboard functionality
- Link management (activate/deactivate, regenerate)
- Auto-sync support with proper cache headers

### 🚧 Link Management
- Create multiple shareable links
- Track access analytics
- QR code generation for mobile sharing
- Subscription instructions for iOS/Google Calendar/Outlook

## Data Storage

The MVP uses **localStorage** for data persistence:
- Events are stored automatically on every change
- State is restored when the application reloads
- No backend required for MVP

### Storage Format

```typescript
{
  events: CalendarEvent[],
  links: PublicLink[],
  metadata: {
    calendarName: string,
    calendarDescription: string,
    version: string,
    domain: string
  }
}
```

## ICS Format Compliance

The application generates RFC 5545 compliant ICS files with:

### Required Fields
- `VERSION:2.0`
- `PRODID:-//ICS Calendar Sync//EN`
- `CALSCALE:GREGORIAN`
- `METHOD:PUBLISH`

### Per Event
- `UID` (unique identifier: event-{nanoid}@domain)
- `DTSTAMP` (creation/modification timestamp)
- `DTSTART` (event start time in UTC)
- `DTEND` (event end time in UTC)
- `SUMMARY` (event title)
- `STATUS` (CONFIRMED/TENTATIVE/CANCELLED)
- Optional: `LOCATION`, `DESCRIPTION`, `CREATED`, `LAST-MODIFIED`

### Special Features
- Line folding for long text (>75 characters)
- Proper character escaping (backslash, comma, semicolon, newline)
- UTC timezone handling

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Known Limitations (MVP)

- No authentication system
- Single calendar per instance
- No multi-user support
- No backend API (frontend-only with localStorage)
- No real-time sync (manual refresh required)
- Calendar view placeholder (not yet implemented)
- Public link generation placeholder (not yet implemented)

## Development Roadmap

### Post-MVP Features
1. **Backend Integration**
   - Node.js/Express or ASP.NET Core API
   - PostgreSQL/SQLite database
   - Public ICS endpoint serving

2. **Authentication**
   - Admin password protection
   - Optional OAuth integration

3. **Advanced Features**
   - Multiple calendar support
   - Recurring event rules (RRULE)
   - Timezone auto-detection
   - Event reminders
   - Calendar sharing permissions

4. **Testing & Quality**
   - Unit tests (Vitest)
   - E2E tests (Playwright)
   - ICS format validation suite
   - Cross-browser testing

## Contributing

This is an MVP implementation. Contributions are welcome for:
- Bug fixes
- Feature enhancements
- Documentation improvements
- Test coverage

## Author

**Sang Pham**
Email: pthanhsang95@gmail.com

## License

ISC

## Support

For issues and feature requests, please use the GitHub issue tracker.

---

**Built with:** React 18, TypeScript, Vite, Tailwind CSS
**MVP Status:** Core functionality complete, backend integration pending
