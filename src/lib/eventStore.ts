import { nanoid } from 'nanoid';
import type {
  AppState,
  AppAction,
  CalendarEvent,
  PublicLink,
  StorageData,
  CalendarMetadata,
} from '../types';

/**
 * Local Storage Key
 */
const STORAGE_KEY = 'ics-calendar-data';

/**
 * Default Calendar Metadata
 */
export const DEFAULT_METADATA: CalendarMetadata = {
  calendarName: 'My Calendar',
  calendarDescription: 'Shared events calendar',
  version: '1.0',
  domain: 'ics-calendar.app',
};

/**
 * Initial Application State
 */
export const initialState: AppState = {
  events: [],
  links: [],
  metadata: DEFAULT_METADATA,
  ui: {
    selectedEvent: null,
    viewMode: 'table',
    isUploading: false,
    isLoading: false,
    error: null,
  },
};

/**
 * State Reducer
 * Handles all state mutations
 */
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_EVENT':
      return {
        ...state,
        events: [...state.events, action.payload],
      };

    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map((event) =>
          event.id === action.payload.id ? action.payload : event
        ),
      };

    case 'DELETE_EVENT':
      return {
        ...state,
        events: state.events.filter((event) => event.id !== action.payload),
      };

    case 'DELETE_EVENTS':
      return {
        ...state,
        events: state.events.filter(
          (event) => !action.payload.includes(event.id)
        ),
      };

    case 'BULK_UPDATE_EVENTS':
      return {
        ...state,
        events: state.events.map((event) => {
          if (!action.payload.eventIds.includes(event.id)) {
            return event;
          }

          let updatedEvent = { ...event };
          const now = new Date().toISOString();

          // Apply direct field updates (Set Value mode)
          if (action.payload.updates) {
            const { updates } = action.payload;
            if (updates.title !== undefined) {
              updatedEvent.title = updates.title;
            }
            if (updates.location !== undefined) {
              updatedEvent.location = updates.location;
            }
            if (updates.description !== undefined) {
              updatedEvent.description = updates.description;
            }
            if (updates.status !== undefined) {
              updatedEvent.status = updates.status;
            }
          }

          // Apply text replacement (Replace Text mode)
          if (action.payload.replaceConfig) {
            const { find, replace, fields, caseSensitive } = action.payload.replaceConfig;
            const regex = new RegExp(
              find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
              caseSensitive ? 'g' : 'gi'
            );

            if (fields.includes('title')) {
              updatedEvent.title = updatedEvent.title.replace(regex, replace);
            }
            if (fields.includes('location') && updatedEvent.location) {
              updatedEvent.location = updatedEvent.location.replace(regex, replace);
            }
            if (fields.includes('description') && updatedEvent.description) {
              updatedEvent.description = updatedEvent.description.replace(regex, replace);
            }
          }

          updatedEvent.lastModified = now;
          return updatedEvent;
        }),
      };

    case 'SET_EVENTS':
      return {
        ...state,
        events: action.payload,
      };

    case 'ADD_LINK':
      return {
        ...state,
        links: [...state.links, action.payload],
      };

    case 'UPDATE_LINK':
      return {
        ...state,
        links: state.links.map((link) =>
          link.id === action.payload.id ? action.payload : link
        ),
      };

    case 'DELETE_LINK':
      return {
        ...state,
        links: state.links.filter((link) => link.id !== action.payload),
      };

    case 'INCREMENT_LINK_ACCESS':
      return {
        ...state,
        links: state.links.map((link) =>
          link.id === action.payload
            ? {
                ...link,
                accessCount: link.accessCount + 1,
                lastAccessed: new Date().toISOString(),
              }
            : link
        ),
      };

    case 'SET_METADATA':
      return {
        ...state,
        metadata: action.payload,
      };

    case 'SET_SELECTED_EVENT':
      return {
        ...state,
        ui: { ...state.ui, selectedEvent: action.payload },
      };

    case 'SET_VIEW_MODE':
      return {
        ...state,
        ui: { ...state.ui, viewMode: action.payload },
      };

    case 'SET_UPLOADING':
      return {
        ...state,
        ui: { ...state.ui, isUploading: action.payload },
      };

    case 'SET_LOADING':
      return {
        ...state,
        ui: { ...state.ui, isLoading: action.payload },
      };

    case 'SET_ERROR':
      return {
        ...state,
        ui: { ...state.ui, error: action.payload },
      };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

/**
 * Generate unique UID for calendar event
 */
export function generateEventUID(domain: string): string {
  const id = nanoid();
  return `event-${id}@${domain}`;
}

/**
 * Generate unique link ID
 */
export function generateLinkID(): string {
  return nanoid();
}

/**
 * Create new calendar event
 */
export function createEvent(
  title: string,
  start: string,
  end: string,
  domain: string,
  options?: {
    location?: string;
    description?: string;
    status?: 'CONFIRMED' | 'TENTATIVE' | 'CANCELLED';
  }
): CalendarEvent {
  const now = new Date().toISOString();
  const id = nanoid();

  return {
    id,
    uid: generateEventUID(domain),
    title,
    start,
    end,
    location: options?.location,
    description: options?.description,
    status: options?.status || 'CONFIRMED',
    created: now,
    lastModified: now,
  };
}

/**
 * Create new public link
 */
export function createPublicLink(name: string): PublicLink {
  return {
    id: generateLinkID(),
    name,
    created: new Date().toISOString(),
    accessCount: 0,
    active: true,
  };
}

/**
 * Save state to localStorage
 */
export function saveToLocalStorage(state: AppState): void {
  try {
    const data: StorageData = {
      events: state.events,
      links: state.links,
      metadata: state.metadata,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

/**
 * Load state from localStorage
 */
export function loadFromLocalStorage(): Partial<AppState> | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    const parsed: StorageData = JSON.parse(data);
    return {
      events: parsed.events || [],
      links: parsed.links || [],
      metadata: parsed.metadata || DEFAULT_METADATA,
    };
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return null;
  }
}

/**
 * Clear localStorage
 */
export function clearLocalStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
}
