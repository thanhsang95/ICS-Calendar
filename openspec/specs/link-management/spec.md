# link-management Specification

## Purpose
TBD - created by archiving change build-ics-calendar-mvp. Update Purpose after archive.
## Requirements
### Requirement: Public Link Generation
The system SHALL allow admins to generate unique public ICS links for sharing calendars.

#### Scenario: Generate new public link
- **GIVEN** an admin clicks "Generate Public Link"
- **WHEN** the link is created
- **THEN** a unique URL in the format `https://yourapp.com/public/ics/{nanoid}.ics` is generated and displayed

#### Scenario: Assign link name
- **GIVEN** an admin generates a new public link
- **WHEN** they are prompted to provide a name
- **THEN** they can enter a descriptive name (e.g., "Company Events 2025") for easy identification

#### Scenario: Generate link without name
- **GIVEN** an admin generates a public link without providing a name
- **WHEN** the link is created
- **THEN** a default name is assigned (e.g., "Public Calendar - {timestamp}")

### Requirement: Link Display
The system SHALL display a list of all generated public links with key information.

#### Scenario: Display active links
- **GIVEN** multiple public links have been generated
- **WHEN** the admin views the link management section
- **THEN** each link is shown with its name, full URL, creation date, and active status

#### Scenario: Display last accessed timestamp
- **GIVEN** a public link has been accessed by users
- **WHEN** the admin views the link list
- **THEN** the last accessed timestamp is displayed for each link

#### Scenario: Empty links list
- **GIVEN** no public links have been generated
- **WHEN** the admin views the link management section
- **THEN** a message is displayed prompting them to generate their first public link

### Requirement: Copy to Clipboard
The system SHALL provide a quick way to copy public link URLs to the clipboard.

#### Scenario: Copy link URL
- **GIVEN** a public link is displayed
- **WHEN** the admin clicks the "Copy" button next to the link
- **THEN** the full URL is copied to the clipboard and a success message is shown

#### Scenario: Copy link failure
- **GIVEN** the browser does not support clipboard API
- **WHEN** the admin clicks "Copy"
- **THEN** the URL is selected in a text field for manual copying

### Requirement: Link Activation Toggle
The system SHALL allow admins to activate or deactivate public links without deleting them.

#### Scenario: Deactivate public link
- **GIVEN** an active public link exists
- **WHEN** the admin toggles the link status to "Inactive"
- **THEN** accessing the link URL returns an empty calendar with message `X-WR-CALDESC:Calendar no longer available`

#### Scenario: Reactivate public link
- **GIVEN** an inactive public link exists
- **WHEN** the admin toggles the link status back to "Active"
- **THEN** accessing the link URL returns the full event calendar

#### Scenario: Visual indication of status
- **GIVEN** multiple links with different statuses exist
- **WHEN** the admin views the link list
- **THEN** inactive links are visually distinguished (grayed out or labeled)

### Requirement: Link Revocation
The system SHALL allow admins to permanently revoke public links.

#### Scenario: Revoke active link
- **GIVEN** an admin selects a public link
- **WHEN** they click "Revoke" and confirm
- **THEN** the link is permanently removed and accessing the URL returns 404

#### Scenario: Revoke confirmation dialog
- **GIVEN** an admin initiates link revocation
- **WHEN** the confirmation dialog is displayed
- **THEN** a warning explains the link will be permanently inaccessible and asks for confirmation

#### Scenario: Cancel revocation
- **GIVEN** an admin is prompted to confirm link revocation
- **WHEN** they click "Cancel"
- **THEN** the link remains active and no changes are made

### Requirement: Link Regeneration
The system SHALL allow admins to regenerate a public link with a new ID while preserving the link name.

#### Scenario: Regenerate link ID
- **GIVEN** an admin selects an existing public link
- **WHEN** they click "Regenerate" and confirm
- **THEN** a new unique ID is generated, the old URL becomes invalid, and the new URL is displayed

#### Scenario: Regeneration confirmation
- **GIVEN** an admin initiates link regeneration
- **WHEN** the confirmation dialog is shown
- **THEN** a warning explains the old URL will stop working and existing subscribers will need the new URL

### Requirement: Link Usage Analytics (MVP: Basic)
The system SHALL track basic usage metrics for each public link.

#### Scenario: Track access count
- **GIVEN** a public link is accessed by calendar apps
- **WHEN** the link management page is viewed
- **THEN** the total number of accesses is displayed for each link

#### Scenario: Track last accessed time
- **GIVEN** a public link was accessed recently
- **WHEN** the admin views the link list
- **THEN** the last accessed timestamp is displayed (e.g., "Accessed 5 minutes ago")

#### Scenario: No access tracking
- **GIVEN** a public link has never been accessed
- **WHEN** the admin views the link list
- **THEN** the last accessed field shows "Never" or "Not yet accessed"

### Requirement: Link Sharing Interface
The system SHALL provide an intuitive interface for sharing generated public links.

#### Scenario: Display QR code for mobile sharing
- **GIVEN** a public link is generated
- **WHEN** the admin clicks "Show QR Code"
- **THEN** a QR code is displayed that can be scanned to open the ICS URL

#### Scenario: Share link via email
- **GIVEN** a public link is displayed
- **WHEN** the admin clicks "Share via Email"
- **THEN** their default email client opens with a pre-filled message containing the link and instructions

#### Scenario: Display subscription instructions
- **GIVEN** a public link is displayed
- **WHEN** the admin clicks "View Instructions"
- **THEN** step-by-step instructions for subscribing in iOS Calendar, Google Calendar, and Outlook are shown

### Requirement: Link Permissions (MVP: Read-only)
The system SHALL ensure all public links provide read-only access to calendar data.

#### Scenario: Read-only access enforcement
- **GIVEN** a user subscribes to a public ICS link
- **WHEN** they view the calendar in their calendar app
- **THEN** events are displayed but cannot be edited or deleted by the user

#### Scenario: Indicate read-only status
- **GIVEN** a public link is generated
- **WHEN** the link details are displayed
- **THEN** a label clearly indicates "Read-only access"

### Requirement: Link Naming Constraints
The system SHALL enforce constraints on link naming to ensure clarity and avoid confusion.

#### Scenario: Maximum link name length
- **GIVEN** an admin enters a link name longer than 100 characters
- **WHEN** they try to save
- **THEN** a validation error is displayed and the name must be shortened

#### Scenario: Duplicate link names allowed
- **GIVEN** a link with the name "Company Events" already exists
- **WHEN** an admin creates another link with the same name
- **THEN** the link is created successfully (names are for admin reference, not unique identifiers)

#### Scenario: Rename existing link
- **GIVEN** a public link exists
- **WHEN** the admin clicks "Rename" and enters a new name
- **THEN** the link name is updated without affecting the link ID or URL

