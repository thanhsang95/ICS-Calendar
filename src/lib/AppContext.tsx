import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from 'react';
import type { AppState, AppAction, BulkUpdatePayload } from '../types';
import {
  appReducer,
  initialState,
  saveToLocalStorage,
  loadFromLocalStorage,
} from './eventStore';

/**
 * Context Type Definition
 */
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

/**
 * Create Context
 */
const AppContext = createContext<AppContextType | undefined>(undefined);

/**
 * Provider Props
 */
interface AppProviderProps {
  children: ReactNode;
}

/**
 * App Context Provider
 * Manages global application state and persistence
 */
export function AppProvider({ children }: AppProviderProps) {
  // Initialize state with data from localStorage if available
  const [state, dispatch] = useReducer(appReducer, initialState, (initial) => {
    const saved = loadFromLocalStorage();
    if (saved) {
      return {
        ...initial,
        ...saved,
      };
    }
    return initial;
  });

  // Save to localStorage whenever events, links, or metadata change
  useEffect(() => {
    saveToLocalStorage(state);
  }, [state.events, state.links, state.metadata]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

/**
 * Custom Hook to Access App Context
 * Throws error if used outside provider
 */
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

/**
 * Custom Hook for Event Operations
 */
export function useEvents() {
  const { state, dispatch } = useAppContext();

  return {
    events: state.events,
    addEvent: (event: AppState['events'][0]) =>
      dispatch({ type: 'ADD_EVENT', payload: event }),
    updateEvent: (event: AppState['events'][0]) =>
      dispatch({ type: 'UPDATE_EVENT', payload: event }),
    deleteEvent: (id: string) =>
      dispatch({ type: 'DELETE_EVENT', payload: id }),
    deleteEvents: (ids: string[]) =>
      dispatch({ type: 'DELETE_EVENTS', payload: ids }),
    bulkUpdateEvents: (payload: BulkUpdatePayload) =>
      dispatch({ type: 'BULK_UPDATE_EVENTS', payload }),
    setEvents: (events: AppState['events']) =>
      dispatch({ type: 'SET_EVENTS', payload: events }),
  };
}

/**
 * Custom Hook for Link Operations
 */
export function useLinks() {
  const { state, dispatch } = useAppContext();

  return {
    links: state.links,
    addLink: (link: AppState['links'][0]) =>
      dispatch({ type: 'ADD_LINK', payload: link }),
    updateLink: (link: AppState['links'][0]) =>
      dispatch({ type: 'UPDATE_LINK', payload: link }),
    deleteLink: (id: string) =>
      dispatch({ type: 'DELETE_LINK', payload: id }),
    incrementLinkAccess: (id: string) =>
      dispatch({ type: 'INCREMENT_LINK_ACCESS', payload: id }),
  };
}

/**
 * Custom Hook for UI State
 */
export function useUI() {
  const { state, dispatch } = useAppContext();

  return {
    ui: state.ui,
    setSelectedEvent: (id: string | null) =>
      dispatch({ type: 'SET_SELECTED_EVENT', payload: id }),
    setViewMode: (mode: AppState['ui']['viewMode']) =>
      dispatch({ type: 'SET_VIEW_MODE', payload: mode }),
    setUploading: (uploading: boolean) =>
      dispatch({ type: 'SET_UPLOADING', payload: uploading }),
    setLoading: (loading: boolean) =>
      dispatch({ type: 'SET_LOADING', payload: loading }),
    setError: (error: string | null) =>
      dispatch({ type: 'SET_ERROR', payload: error }),
  };
}

/**
 * Custom Hook for Metadata Operations
 */
export function useMetadata() {
  const { state, dispatch } = useAppContext();

  return {
    metadata: state.metadata,
    setMetadata: (metadata: AppState['metadata']) =>
      dispatch({ type: 'SET_METADATA', payload: metadata }),
  };
}
