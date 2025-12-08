# Change: Backend ICS Sync & Public Endpoints

## Why
Users need automatic calendar synchronization without manual file downloads. Calendar apps (iOS Calendar, Google Calendar, Outlook) support subscribing to public ICS URLs that automatically poll for updates. This requires a backend server to serve ICS files at stable public URLs with proper caching headers.

## What Changes
This change introduces backend infrastructure and public ICS endpoint serving:

### Backend Infrastructure
- **API Server**: Node.js/Express or ASP.NET Core REST API
- **Database**: SQLite or PostgreSQL for event persistence
- **Public ICS Endpoints**: Serve RFC 5545 compliant ICS files at `/public/ics/:linkId.ics`
- **Link Management API**: CRUD operations for public link generation and lifecycle
- **Authentication**: Admin password protection for management interface

### Public ICS Endpoint Features
- Generate unique public URLs for calendar subscription
- Set proper HTTP headers (Content-Type, Cache-Control, CORS)
- Handle inactive/invalid links gracefully
- Optimize for fast generation (<200ms for 50 events)
- Support calendar app auto-polling (15-minute intervals)

### Link Management Features
- Generate unique link IDs (nanoid, 21 characters)
- Activate/deactivate links without deleting
- Revoke and regenerate links
- Basic analytics (access count, last accessed time)
- Optional: QR code generation for mobile sharing

### Frontend Integration
- Replace localStorage with backend API calls
- Update event CRUD to use REST endpoints
- Integrate link management UI with backend
- Display subscription instructions for iOS/Google/Outlook

## Impact
**Affected specs**:
- `public-ics-endpoint` (new capability)
- `link-management` (new capability)
- `backend-api` (new capability)
- `database-persistence` (new capability)
- `authentication` (new capability)

**Affected code**:
- **New files**:
  - Backend server (src/server/ or backend/)
  - API routes and controllers
  - Database schema and migrations
  - Authentication middleware
- **Modified files**:
  - Frontend API service layer
  - Event context (replace localStorage with API)
  - Link management components
  - Environment configuration

**Tech Stack**:
- **Option 1 - Node.js**: Express + SQLite/PostgreSQL + bcrypt
- **Option 2 - ASP.NET Core**: C# + Entity Framework + SQLite/PostgreSQL
- **Deployment**: Railway, Render, or Heroku
- **Frontend Changes**: Axios/fetch for API calls

**Success Metrics**:
- Admin can publish a calendar link in < 2 minutes
- 100% subscription success rate across iOS/Android/Google Calendar
- Updates visible within 15 minutes of admin changes
- 99.9% uptime for public ICS endpoints
- <200ms response time for ICS generation

**Dependencies**:
- Frontend MVP must be complete (build-ics-calendar-mvp)
- Public URL/domain for deployment
- Database hosting (if using PostgreSQL)

## Implementation Phases

### Phase 1: Basic Backend (Week 1)
- Set up Express/ASP.NET Core server
- Create database schema
- Implement event CRUD API endpoints
- Replace frontend localStorage with API calls

### Phase 2: Public ICS Endpoints (Week 2)
- Implement `/public/ics/:linkId.ics` route
- Set proper HTTP headers for calendar apps
- Add link generation and management API
- Test with iOS Calendar, Google Calendar, Outlook

### Phase 3: Authentication & Security (Week 3)
- Add admin authentication
- Implement password-based login
- Secure API endpoints
- Add CORS configuration

### Phase 4: Deployment & Testing (Week 4)
- Deploy backend to Railway/Render
- Deploy frontend to Vercel/Netlify
- End-to-end testing across calendar apps
- Performance optimization and monitoring

## Author
Sang Pham (pthanhsang95@gmail.com)

## Status
📋 **Proposed** - Not yet started
🔗 **Depends on**: build-ics-calendar-mvp (must be complete)
