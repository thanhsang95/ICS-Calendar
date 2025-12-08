# event-crud Specification

## Purpose
TBD - created by archiving change build-ics-calendar-mvp. Update Purpose after archive.
## Requirements
### Requirement: Event Creation
The system SHALL allow admins to create new calendar events through a form interface.

#### Scenario: Create basic event
- **GIVEN** an admin opens the "Add Event" form
- **WHEN** they enter title, start time, end time and click "Save"
- **THEN** a new event is created with a unique ID and appears in the event list

#### Scenario: Create event with all fields
- **GIVEN** an admin opens the "Add Event" form
- **WHEN** they fill in title, start time, end time, location, description, and status
- **THEN** the event is created with all fields populated

#### Scenario: Validate required fields
- **GIVEN** an admin opens the "Add Event" form
- **WHEN** they try to save without entering a title or start time
- **THEN** validation errors are displayed and the form cannot be submitted

#### Scenario: Validate time logic
- **GIVEN** an admin enters an end time that is before the start time
- **WHEN** they try to save the event
- **THEN** a validation error is displayed indicating the time conflict

### Requirement: Event Display
The system SHALL display all events in a sortable table with key information visible.

#### Scenario: Display event list
- **GIVEN** multiple events exist in the system
- **WHEN** the admin views the event table
- **THEN** each event shows title, start/end times, location, and status in columns

#### Scenario: Sort events by column
- **GIVEN** the event table is displayed
- **WHEN** the admin clicks a column header (e.g., "Start Time")
- **THEN** events are sorted by that column in ascending order (click again for descending)

#### Scenario: Empty state display
- **GIVEN** no events exist in the system
- **WHEN** the admin views the event table
- **THEN** a helpful message is displayed prompting them to upload an ICS file or create an event

### Requirement: Event Editing
The system SHALL allow admins to edit existing events with inline editing or a modal form.

#### Scenario: Inline edit event title
- **GIVEN** an event is displayed in the table
- **WHEN** the admin clicks the title field and edits the text
- **THEN** the change is saved when they press Enter or click outside the field

#### Scenario: Edit event in modal form
- **GIVEN** an admin clicks the "Edit" button on an event row
- **WHEN** the event form modal opens with pre-filled data
- **THEN** they can modify any field and save changes

#### Scenario: Cancel editing
- **GIVEN** an admin is editing an event
- **WHEN** they click "Cancel" or press Escape
- **THEN** changes are discarded and the original event data is preserved

### Requirement: Event Deletion
The system SHALL allow admins to delete one or more events.

#### Scenario: Delete single event
- **GIVEN** an event is displayed in the table
- **WHEN** the admin clicks the "Delete" button and confirms
- **THEN** the event is removed from the list

#### Scenario: Bulk delete events
- **GIVEN** multiple events are selected via checkboxes
- **WHEN** the admin clicks "Delete Selected" and confirms
- **THEN** all selected events are removed from the list

#### Scenario: Cancel deletion
- **GIVEN** an admin initiates an event deletion
- **WHEN** they click "Cancel" in the confirmation dialog
- **THEN** no events are deleted and the list remains unchanged

### Requirement: Event Data Persistence
The system SHALL persist event data locally and sync with backend storage (if enabled).

#### Scenario: Auto-save on edit
- **GIVEN** an admin edits an event
- **WHEN** the edit is completed
- **THEN** the change is automatically saved to local storage (JSON file or backend API)

#### Scenario: Load events on page refresh
- **GIVEN** events have been created or modified
- **WHEN** the admin refreshes the page
- **THEN** all events are loaded from storage and displayed correctly

#### Scenario: Handle storage failure
- **GIVEN** the system attempts to save event data
- **WHEN** storage is unavailable (network error, quota exceeded)
- **THEN** an error message is displayed and the admin is prompted to retry

### Requirement: Event UID Generation
The system SHALL generate globally unique identifiers for each event according to RFC 5545 requirements.

#### Scenario: Generate UID for new event
- **GIVEN** an admin creates a new event
- **WHEN** the event is saved
- **THEN** a UID is generated in the format `event-{nanoid}@{domain}` (e.g., `event-abc123xyz@ics-calendar.app`)

#### Scenario: Preserve UID on edit
- **GIVEN** an event with an existing UID is edited
- **WHEN** the admin saves changes
- **THEN** the UID remains unchanged

#### Scenario: Import UID from uploaded ICS
- **GIVEN** an ICS file is uploaded with events containing UIDs
- **WHEN** the file is parsed
- **THEN** original UIDs are preserved to avoid duplication in subscribed calendars

### Requirement: Event Timestamps
The system SHALL maintain creation and modification timestamps for audit trail and sync purposes.

#### Scenario: Record creation timestamp
- **GIVEN** a new event is created
- **WHEN** it is saved
- **THEN** `created` and `lastModified` timestamps are set to the current UTC time

#### Scenario: Update modification timestamp
- **GIVEN** an existing event is edited
- **WHEN** changes are saved
- **THEN** the `lastModified` timestamp is updated to the current UTC time while `created` remains unchanged

#### Scenario: Display timestamp information
- **GIVEN** an event is displayed in the table or form
- **WHEN** the admin views event details
- **THEN** creation and last modified times are visible (formatted for readability)

