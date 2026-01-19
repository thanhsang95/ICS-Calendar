/**
 * Calendar Event Interface
 * Represents a single calendar event with all required and optional properties
 */
export interface CalendarEvent {
  id: string;              // nanoid (21 chars)
  uid: string;             // RFC 5545 UID (domain-based: event-{id}@yourapp.com)
  title: string;           // SUMMARY
  start: string;           // DTSTART (ISO 8601 UTC)
  end: string;             // DTEND (ISO 8601 UTC)
  location?: string;       // LOCATION
  description?: string;    // DESCRIPTION
  status: EventStatus;     // CONFIRMED | TENTATIVE | CANCELLED
  color?: string;          // Extracted color from location (e.g., "đỏ", "tím", "xanh")
  created: string;         // CREATED (ISO 8601 UTC)
  lastModified: string;    // LAST-MODIFIED (ISO 8601 UTC)
}

/**
 * Event Status Enum
 */
export type EventStatus = 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED';

/**
 * Public Link Interface
 * Represents a shareable public ICS link
 */
export interface PublicLink {
  id: string;              // nanoid (21 chars)
  name: string;            // Admin-friendly name
  created: string;         // Creation timestamp
  lastAccessed?: string;   // Last fetch timestamp
  accessCount: number;     // Number of times accessed
  active: boolean;         // Enable/disable without deletion
}

/**
 * Calendar Metadata
 * Global calendar settings and information
 */
export interface CalendarMetadata {
  calendarName: string;
  calendarDescription: string;
  version: string;
  domain: string;          // Domain for UID generation (e.g., "ics-calendar.app")
}

/**
 * Application State Interface
 * Global application state managed by Context API
 */
export interface AppState {
  events: CalendarEvent[];
  links: PublicLink[];
  metadata: CalendarMetadata;
  ui: UIState;
}

/**
 * UI State Interface
 * Manages UI-specific state
 */
export interface UIState {
  selectedEvent: string | null;
  viewMode: ViewMode;
  isUploading: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * View Mode Type
 */
export type ViewMode = 'table' | 'calendar';

/**
 * Action Types for State Reducer
 */
export type AppAction =
  | { type: 'ADD_EVENT'; payload: CalendarEvent }
  | { type: 'UPDATE_EVENT'; payload: CalendarEvent }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'DELETE_EVENTS'; payload: string[] }
  | { type: 'BULK_UPDATE_EVENTS'; payload: BulkUpdatePayload }
  | { type: 'SET_EVENTS'; payload: CalendarEvent[] }
  | { type: 'ADD_LINK'; payload: PublicLink }
  | { type: 'UPDATE_LINK'; payload: PublicLink }
  | { type: 'DELETE_LINK'; payload: string }
  | { type: 'INCREMENT_LINK_ACCESS'; payload: string }
  | { type: 'SET_METADATA'; payload: CalendarMetadata }
  | { type: 'SET_SELECTED_EVENT'; payload: string | null }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SET_UPLOADING'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET_STATE' };

/**
 * Storage Data Structure
 * Format for persisting data to localStorage/JSON
 */
export interface StorageData {
  events: CalendarEvent[];
  links: PublicLink[];
  metadata: CalendarMetadata;
}

/**
 * ICS Parse Result
 * Result from parsing an uploaded ICS file
 */
export interface ICSParseResult {
  success: boolean;
  events?: CalendarEvent[];
  error?: string;
  metadata?: Partial<CalendarMetadata>;
}

/**
 * Form Data for Event Creation/Editing
 */
export interface EventFormData {
  title: string;
  start: string;
  end: string;
  location?: string;
  description?: string;
  status: EventStatus;
  color?: string;
}

/**
 * Replace Configuration for Bulk Update
 * Used for find-and-replace text operations
 */
export interface ReplaceConfig {
  find: string;
  replace: string;
  fields: ('title' | 'location' | 'description')[];
  caseSensitive: boolean;
}

/**
 * Bulk Update Payload
 * Contains event IDs and update configuration
 */
export interface BulkUpdatePayload {
  eventIds: string[];
  updates?: Partial<Pick<CalendarEvent, 'title' | 'location' | 'description' | 'status'>>;
  replaceConfig?: ReplaceConfig;
}
