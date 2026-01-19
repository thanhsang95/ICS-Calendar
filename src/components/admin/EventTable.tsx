import { useState } from 'react';
import { format } from 'date-fns';
import {
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
  Settings2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { EventForm } from './EventForm';
import { BulkOperationsModal } from './BulkOperationsModal';
import { useEvents } from '../../lib/AppContext';
import type { CalendarEvent } from '../../types';

export function EventTable() {
  const { events, deleteEvent, deleteEvents } = useEvents();
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBulkOpsOpen, setIsBulkOpsOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState<'title' | 'start' | 'status'>(
    'start'
  );
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Handle column sort
  const handleSort = (column: 'title' | 'start' | 'status') => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Sort events
  const sortedEvents = [...events].sort((a, b) => {
    let comparison = 0;

    switch (sortColumn) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'start':
        comparison = new Date(a.start).getTime() - new Date(b.start).getTime();
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEvents(events.map((e) => e.id));
    } else {
      setSelectedEvents([]);
    }
  };

  // Handle select one
  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedEvents([...selectedEvents, id]);
    } else {
      setSelectedEvents(selectedEvents.filter((eventId) => eventId !== id));
    }
  };

  // Handle bulk delete
  const handleBulkDelete = () => {
    if (
      selectedEvents.length > 0 &&
      window.confirm(
        `Delete ${selectedEvents.length} selected event(s)? This cannot be undone.`
      )
    ) {
      deleteEvents(selectedEvents);
      setSelectedEvents([]);
    }
  };

  // Handle edit
  const handleEdit = (event: CalendarEvent) => {
    setEditingEvent(event);
    setIsFormOpen(true);
  };

  // Handle delete
  const handleDelete = (event: CalendarEvent) => {
    if (window.confirm(`Delete "${event.title}"? This cannot be undone.`)) {
      deleteEvent(event.id);
    }
  };

  // Handle new event
  const handleNewEvent = () => {
    setEditingEvent(null);
    setIsFormOpen(true);
  };

  // Status icon and color
  const getStatusDisplay = (status: CalendarEvent['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Confirmed
          </span>
        );
      case 'TENTATIVE':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Tentative
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            Cancelled
          </span>
        );
    }
  };

  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg mb-4">
          No events yet. Upload an ICS file or create your first event.
        </p>
        <Button onClick={handleNewEvent}>
          <Plus className="w-4 h-4 mr-2" />
          Create Event
        </Button>
        <EventForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          event={editingEvent}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Actions bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="secondary" size="sm" onClick={() => setIsBulkOpsOpen(true)}>
            <Settings2 className="w-4 h-4 mr-2" />
            Bulk Operations
          </Button>
          {selectedEvents.length > 0 && (
            <Button variant="danger" size="sm" onClick={handleBulkDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete {selectedEvents.length} Selected
            </Button>
          )}
        </div>
        <Button onClick={handleNewEvent}>
          <Plus className="w-4 h-4 mr-2" />
          Add Event
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left w-12">
                  <input
                    type="checkbox"
                    checked={
                      events.length > 0 &&
                      selectedEvents.length === events.length
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('title')}
                >
                  Title
                  {sortColumn === 'title' && (
                    <span className="ml-1">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('start')}
                >
                  Start
                  {sortColumn === 'start' && (
                    <span className="ml-1">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('status')}
                >
                  Status
                  {sortColumn === 'status' && (
                    <span className="ml-1">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedEvents.map((event) => (
                <tr
                  key={event.id}
                  className={`hover:bg-gray-50 ${selectedEvents.includes(event.id) ? 'bg-blue-50' : ''}`}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(event.id)}
                      onChange={(e) =>
                        handleSelectOne(event.id, e.target.checked)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {event.title}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {format(new Date(event.start), 'MMM d, yyyy h:mm a')}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {format(new Date(event.end), 'MMM d, yyyy h:mm a')}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {event.location || '-'}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {getStatusDisplay(event.status)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right space-x-2">
                    <button
                      onClick={() => handleEdit(event)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit event"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(event)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Event Form Modal */}
      <EventForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingEvent(null);
        }}
        event={editingEvent}
      />

      {/* Bulk Operations Modal */}
      <BulkOperationsModal
        isOpen={isBulkOpsOpen}
        onClose={() => setIsBulkOpsOpen(false)}
      />
    </div>
  );
}
