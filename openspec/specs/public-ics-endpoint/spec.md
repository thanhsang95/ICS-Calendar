# public-ics-endpoint Specification

## Purpose
TBD - created by archiving change build-ics-calendar-mvp. Update Purpose after archive.
## Requirements
### Requirement: ICS Endpoint URL Structure
The system SHALL provide public ICS URLs in the format `/public/ics/{linkId}.ics` where linkId is a unique identifier.

#### Scenario: Generate unique link ID
- **GIVEN** an admin creates a new public link
- **WHEN** the link is generated
- **THEN** a cryptographically secure random ID (nanoid, 21 characters) is assigned

#### Scenario: Access ICS file via public URL
- **GIVEN** a public link exists with ID `abc123xyz`
- **WHEN** a user navigates to `/public/ics/abc123xyz.ics`
- **THEN** a valid iCalendar file is returned

#### Scenario: Handle invalid link ID
- **GIVEN** a user accesses a non-existent link ID
- **WHEN** they navigate to `/public/ics/invalid-id.ics`
- **THEN** a 404 status code is returned with a user-friendly error message

### Requirement: ICS Format Compliance
The system SHALL generate ICS files that comply with RFC 5545 iCalendar specification.

#### Scenario: Generate valid VCALENDAR structure
- **GIVEN** events exist in the system
- **WHEN** the ICS endpoint is accessed
- **THEN** the response includes required VCALENDAR properties (VERSION:2.0, PRODID, CALSCALE:GREGORIAN, METHOD:PUBLISH)

#### Scenario: Generate valid VEVENT entries
- **GIVEN** an event is stored in the system
- **WHEN** the ICS file is generated
- **THEN** the VEVENT includes required fields (UID, DTSTAMP, DTSTART, SUMMARY) and optional fields (DTEND, LOCATION, DESCRIPTION, STATUS)

#### Scenario: Apply line folding rules
- **GIVEN** an event has a description longer than 75 characters
- **WHEN** the ICS file is generated
- **THEN** the DESCRIPTION field is properly folded according to RFC 5545 (line breaks with leading space)

#### Scenario: Escape special characters
- **GIVEN** an event title contains special characters (commas, semicolons, newlines)
- **WHEN** the ICS file is generated
- **THEN** special characters are properly escaped per RFC 5545 rules

### Requirement: HTTP Response Headers
The system SHALL set appropriate HTTP headers to enable calendar app auto-sync functionality.

#### Scenario: Set content type header
- **GIVEN** a public ICS endpoint is accessed
- **WHEN** the response is returned
- **THEN** the `Content-Type` header is set to `text/calendar; charset=utf-8`

#### Scenario: Set cache control header
- **GIVEN** a public ICS endpoint is accessed
- **WHEN** the response is returned
- **THEN** the `Cache-Control` header is set to `max-age=300, public` (5-minute cache)

#### Scenario: Set CORS headers
- **GIVEN** a calendar app makes a cross-origin request to the ICS endpoint
- **WHEN** the response is returned
- **THEN** the `Access-Control-Allow-Origin` header is set to `*` to allow all calendar apps

#### Scenario: Set content disposition header
- **GIVEN** a public ICS endpoint is accessed
- **WHEN** the response is returned
- **THEN** the `Content-Disposition` header is set to `inline; filename="calendar.ics"` to allow in-browser viewing

### Requirement: Real-time Event Inclusion
The system SHALL include all active events in the generated ICS file at the time of request.

#### Scenario: Include newly added events
- **GIVEN** an admin adds a new event after a link is generated
- **WHEN** the public ICS endpoint is accessed
- **THEN** the new event is included in the ICS file

#### Scenario: Exclude deleted events
- **GIVEN** an admin deletes an event
- **WHEN** the public ICS endpoint is accessed
- **THEN** the deleted event is not included in the ICS file

#### Scenario: Reflect edited events
- **GIVEN** an admin edits an event's title and time
- **WHEN** the public ICS endpoint is accessed
- **THEN** the ICS file contains the updated event information with a new LAST-MODIFIED timestamp

### Requirement: Calendar Metadata
The system SHALL include calendar-level metadata in the ICS file.

#### Scenario: Include calendar name
- **GIVEN** the admin has set a calendar name
- **WHEN** the ICS file is generated
- **THEN** the `X-WR-CALNAME` property is included with the calendar name

#### Scenario: Include calendar description
- **GIVEN** the admin has set a calendar description
- **WHEN** the ICS file is generated
- **THEN** the `X-WR-CALDESC` property is included with the description

#### Scenario: Default calendar metadata
- **GIVEN** no calendar name or description is set
- **WHEN** the ICS file is generated
- **THEN** default values are used (`X-WR-CALNAME:Shared Calendar`, `X-WR-CALDESC:Auto-sync calendar`)

### Requirement: Error Handling
The system SHALL handle errors gracefully when generating ICS files.

#### Scenario: Invalid event data
- **GIVEN** an event has corrupted or missing required data
- **WHEN** the ICS file is generated
- **THEN** the event is skipped with a logged warning and the ICS file is still returned with valid events

#### Scenario: Empty calendar
- **GIVEN** no events exist in the system
- **WHEN** the ICS endpoint is accessed
- **THEN** a valid ICS file is returned with VCALENDAR structure but no VEVENT entries

#### Scenario: Generation timeout
- **GIVEN** the ICS generation takes longer than 5 seconds
- **WHEN** the timeout is reached
- **THEN** a 500 error is returned with a message indicating the service is temporarily unavailable

### Requirement: Performance
The system SHALL generate ICS files efficiently to support frequent polling by calendar apps.

#### Scenario: Fast generation for typical calendar
- **GIVEN** a calendar has 50 events
- **WHEN** the ICS endpoint is accessed
- **THEN** the file is generated and returned in under 200ms

#### Scenario: Concurrent request handling
- **GIVEN** multiple users access the same public link simultaneously
- **WHEN** the requests are processed
- **THEN** each request is handled without timeouts or errors

### Requirement: Calendar App Compatibility
The system SHALL ensure generated ICS files work correctly with major calendar applications.

#### Scenario: iOS Calendar compatibility
- **GIVEN** a user subscribes to the ICS link in iOS Calendar
- **WHEN** they view their calendar
- **THEN** all events are displayed correctly with proper times, titles, and locations

#### Scenario: Google Calendar compatibility
- **GIVEN** a user subscribes to the ICS link in Google Calendar
- **WHEN** they view their calendar
- **THEN** all events are displayed correctly and updates sync automatically

#### Scenario: Outlook compatibility
- **GIVEN** a user subscribes to the ICS link in Outlook (desktop or web)
- **WHEN** they view their calendar
- **THEN** all events are displayed correctly with proper formatting

#### Scenario: Timezone handling in calendar apps
- **GIVEN** events are stored in UTC
- **WHEN** a user in a different timezone views the calendar
- **THEN** the calendar app displays events in the user's local timezone correctly

