import { useState, useMemo } from 'react';
import { Search, Replace, Trash2, Edit3, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useEvents } from '../../lib/AppContext';
import type { CalendarEvent, EventStatus, ReplaceConfig } from '../../types';

interface BulkOperationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type MainTab = 'update' | 'delete';
type UpdateMode = 'setValue' | 'replaceText';
type StatusFilter = EventStatus | 'ALL';

interface SetValueFormData {
  title: string;
  location: string;
  description: string;
  status: EventStatus | '';
}

interface ReplaceFormData {
  find: string;
  replace: string;
  caseSensitive: boolean;
  fields: {
    title: boolean;
    location: boolean;
    description: boolean;
  };
}

export function BulkOperationsModal({ isOpen, onClose }: BulkOperationsModalProps) {
  const { events, deleteEvents, bulkUpdateEvents } = useEvents();

  // Filter state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  // Tab state
  const [mainTab, setMainTab] = useState<MainTab>('update');
  const [updateMode, setUpdateMode] = useState<UpdateMode>('setValue');

  // Set Value form
  const [setValueForm, setSetValueForm] = useState<SetValueFormData>({
    title: '',
    location: '',
    description: '',
    status: '',
  });

  // Replace Text form
  const [replaceForm, setReplaceForm] = useState<ReplaceFormData>({
    find: '',
    replace: '',
    caseSensitive: false,
    fields: {
      title: true,
      location: false,
      description: false,
    },
  });

  // Preview state for replace mode
  const [showPreview, setShowPreview] = useState(false);

  // Filter events based on date range and status
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      // Status filter
      if (statusFilter !== 'ALL' && event.status !== statusFilter) {
        return false;
      }

      // Date range filter (overlap logic)
      if (startDate || endDate) {
        const eventStart = new Date(event.start);
        const eventEnd = new Date(event.end);

        if (startDate) {
          const filterStart = new Date(startDate);
          filterStart.setHours(0, 0, 0, 0);
          // Event must end after filter start
          if (eventEnd < filterStart) {
            return false;
          }
        }

        if (endDate) {
          const filterEnd = new Date(endDate);
          filterEnd.setHours(23, 59, 59, 999);
          // Event must start before filter end
          if (eventStart > filterEnd) {
            return false;
          }
        }
      }

      return true;
    });
  }, [events, startDate, endDate, statusFilter]);

  // Preview replace results
  const replacePreview = useMemo(() => {
    if (!replaceForm.find || !showPreview) return [];

    const regex = new RegExp(
      replaceForm.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      replaceForm.caseSensitive ? 'g' : 'gi'
    );

    return filteredEvents
      .map((event) => {
        const changes: { field: string; before: string; after: string }[] = [];

        if (replaceForm.fields.title && regex.test(event.title)) {
          changes.push({
            field: 'Title',
            before: event.title,
            after: event.title.replace(regex, replaceForm.replace),
          });
        }
        if (replaceForm.fields.location && event.location && regex.test(event.location)) {
          changes.push({
            field: 'Location',
            before: event.location,
            after: event.location.replace(regex, replaceForm.replace),
          });
        }
        if (replaceForm.fields.description && event.description && regex.test(event.description)) {
          changes.push({
            field: 'Description',
            before: event.description,
            after: event.description.replace(regex, replaceForm.replace),
          });
        }

        return changes.length > 0 ? { event, changes } : null;
      })
      .filter(Boolean) as { event: CalendarEvent; changes: { field: string; before: string; after: string }[] }[];
  }, [filteredEvents, replaceForm, showPreview]);

  // Handle Set Value update
  const handleSetValueUpdate = () => {
    if (filteredEvents.length === 0) return;

    const hasUpdates = setValueForm.title || setValueForm.location ||
                       setValueForm.description || setValueForm.status;

    if (!hasUpdates) {
      alert('Please fill in at least one field to update.');
      return;
    }

    if (!window.confirm(`Update ${filteredEvents.length} event(s)? This cannot be undone.`)) {
      return;
    }

    const updates: Partial<Pick<CalendarEvent, 'title' | 'location' | 'description' | 'status'>> = {};

    if (setValueForm.title) updates.title = setValueForm.title;
    if (setValueForm.location) updates.location = setValueForm.location;
    if (setValueForm.description) updates.description = setValueForm.description;
    if (setValueForm.status) updates.status = setValueForm.status;

    bulkUpdateEvents({
      eventIds: filteredEvents.map((e) => e.id),
      updates,
    });

    onClose();
  };

  // Handle Replace Text update
  const handleReplaceUpdate = () => {
    if (replacePreview.length === 0) {
      alert('No matches found. Nothing to replace.');
      return;
    }

    if (!window.confirm(`Apply text replacement to ${replacePreview.length} event(s)? This cannot be undone.`)) {
      return;
    }

    const selectedFields: ('title' | 'location' | 'description')[] = [];
    if (replaceForm.fields.title) selectedFields.push('title');
    if (replaceForm.fields.location) selectedFields.push('location');
    if (replaceForm.fields.description) selectedFields.push('description');

    const replaceConfig: ReplaceConfig = {
      find: replaceForm.find,
      replace: replaceForm.replace,
      fields: selectedFields,
      caseSensitive: replaceForm.caseSensitive,
    };

    bulkUpdateEvents({
      eventIds: filteredEvents.map((e) => e.id),
      replaceConfig,
    });

    onClose();
  };

  // Handle Bulk Delete
  const handleBulkDelete = () => {
    if (filteredEvents.length === 0) return;

    if (!window.confirm(`Delete ${filteredEvents.length} event(s)? This cannot be undone.`)) {
      return;
    }

    deleteEvents(filteredEvents.map((e) => e.id));
    onClose();
  };

  // Reset form when modal closes
  const handleClose = () => {
    setStartDate('');
    setEndDate('');
    setStatusFilter('ALL');
    setMainTab('update');
    setUpdateMode('setValue');
    setSetValueForm({ title: '', location: '', description: '', status: '' });
    setReplaceForm({
      find: '',
      replace: '',
      caseSensitive: false,
      fields: { title: true, location: false, description: false },
    });
    setShowPreview(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Bulk Operations"
      size="xl"
    >
      <div className="space-y-6">
        {/* Filter Section */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <h3 className="text-sm font-medium text-gray-700">Filter Events</h3>

          {/* Date Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-600 mb-1">
                From Date
              </label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-600 mb-1">
                To Date
              </label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Status</label>
            <div className="flex flex-wrap gap-3">
              {(['ALL', 'CONFIRMED', 'TENTATIVE', 'CANCELLED'] as const).map((status) => (
                <label key={status} className="inline-flex items-center">
                  <input
                    type="radio"
                    name="statusFilter"
                    value={status}
                    checked={statusFilter === status}
                    onChange={() => setStatusFilter(status)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Filtered Count */}
          <div className="text-sm text-gray-600">
            <span className="font-semibold text-blue-600">{filteredEvents.length}</span> event(s) match the filter criteria
          </div>
        </div>

        {/* Main Tabs: Update / Delete */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setMainTab('update')}
              className={`py-3 px-6 text-sm font-medium border-b-2 ${
                mainTab === 'update'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <RefreshCw className="w-4 h-4 inline-block mr-2" />
              Update
            </button>
            <button
              onClick={() => setMainTab('delete')}
              className={`py-3 px-6 text-sm font-medium border-b-2 ${
                mainTab === 'delete'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Trash2 className="w-4 h-4 inline-block mr-2" />
              Delete
            </button>
          </nav>
        </div>

        {/* Update Tab Content */}
        {mainTab === 'update' && (
          <div className="space-y-4">
            {/* Update Mode Sub-tabs */}
            <div className="flex space-x-2">
              <button
                onClick={() => setUpdateMode('setValue')}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  updateMode === 'setValue'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Edit3 className="w-4 h-4 inline-block mr-2" />
                Set Value
              </button>
              <button
                onClick={() => setUpdateMode('replaceText')}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  updateMode === 'replaceText'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Replace className="w-4 h-4 inline-block mr-2" />
                Replace Text
              </button>
            </div>

            {/* Set Value Mode */}
            {updateMode === 'setValue' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Set new values for the filtered events. Empty fields will be skipped.
                </p>

                <div>
                  <label htmlFor="sv-title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    id="sv-title"
                    value={setValueForm.title}
                    onChange={(e) => setSetValueForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Leave empty to keep unchanged"
                  />
                </div>

                <div>
                  <label htmlFor="sv-location" className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    id="sv-location"
                    value={setValueForm.location}
                    onChange={(e) => setSetValueForm((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Leave empty to keep unchanged"
                  />
                </div>

                <div>
                  <label htmlFor="sv-description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="sv-description"
                    value={setValueForm.description}
                    onChange={(e) => setSetValueForm((prev) => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Leave empty to keep unchanged"
                  />
                </div>

                <div>
                  <label htmlFor="sv-status" className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    id="sv-status"
                    value={setValueForm.status}
                    onChange={(e) => setSetValueForm((prev) => ({ ...prev, status: e.target.value as EventStatus | '' }))}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">No Change</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="TENTATIVE">Tentative</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <Button
                  variant="primary"
                  onClick={handleSetValueUpdate}
                  disabled={filteredEvents.length === 0}
                  className="w-full sm:w-auto"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Apply Update to {filteredEvents.length} Event(s)
                </Button>
              </div>
            )}

            {/* Replace Text Mode */}
            {updateMode === 'replaceText' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Find and replace text within the filtered events.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rt-find" className="block text-sm font-medium text-gray-700 mb-1">
                      Find
                    </label>
                    <input
                      type="text"
                      id="rt-find"
                      value={replaceForm.find}
                      onChange={(e) => {
                        setReplaceForm((prev) => ({ ...prev, find: e.target.value }));
                        setShowPreview(false);
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Text to find"
                    />
                  </div>
                  <div>
                    <label htmlFor="rt-replace" className="block text-sm font-medium text-gray-700 mb-1">
                      Replace with
                    </label>
                    <input
                      type="text"
                      id="rt-replace"
                      value={replaceForm.replace}
                      onChange={(e) => {
                        setReplaceForm((prev) => ({ ...prev, replace: e.target.value }));
                        setShowPreview(false);
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Replacement text"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={replaceForm.caseSensitive}
                      onChange={(e) => {
                        setReplaceForm((prev) => ({ ...prev, caseSensitive: e.target.checked }));
                        setShowPreview(false);
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Case sensitive</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search in fields:
                  </label>
                  <div className="flex flex-wrap gap-4">
                    {(['title', 'location', 'description'] as const).map((field) => (
                      <label key={field} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          checked={replaceForm.fields[field]}
                          onChange={(e) => {
                            setReplaceForm((prev) => ({
                              ...prev,
                              fields: { ...prev.fields, [field]: e.target.checked },
                            }));
                            setShowPreview(false);
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700 capitalize">{field}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => setShowPreview(true)}
                    disabled={!replaceForm.find}
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Preview Changes
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleReplaceUpdate}
                    disabled={!replaceForm.find || replacePreview.length === 0}
                  >
                    <Replace className="w-4 h-4 mr-2" />
                    Apply Replace
                  </Button>
                </div>

                {/* Preview Results */}
                {showPreview && (
                  <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                      <span className="text-sm font-medium text-gray-700">
                        Preview: {replacePreview.length} event(s) will be affected
                      </span>
                    </div>
                    {replacePreview.length === 0 ? (
                      <div className="p-4 text-sm text-gray-500">
                        No matches found with the current search criteria.
                      </div>
                    ) : (
                      <div className="max-h-48 overflow-y-auto">
                        {replacePreview.slice(0, 10).map(({ event, changes }) => (
                          <div key={event.id} className="p-3 border-b border-gray-100 last:border-b-0">
                            <div className="text-sm font-medium text-gray-800 mb-1">
                              {event.title}
                            </div>
                            {changes.map((change, i) => (
                              <div key={i} className="text-xs text-gray-600">
                                <span className="font-medium">{change.field}:</span>{' '}
                                <span className="line-through text-red-600">{change.before}</span>{' '}
                                → <span className="text-green-600">{change.after}</span>
                              </div>
                            ))}
                          </div>
                        ))}
                        {replacePreview.length > 10 && (
                          <div className="p-3 text-sm text-gray-500 text-center">
                            ...and {replacePreview.length - 10} more event(s)
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Delete Tab Content */}
        {mainTab === 'delete' && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-red-800 mb-2">
                Delete Filtered Events
              </h4>
              <p className="text-sm text-red-700 mb-4">
                This will permanently delete all {filteredEvents.length} event(s) that match your filter criteria.
                This action cannot be undone.
              </p>
              <Button
                variant="danger"
                onClick={handleBulkDelete}
                disabled={filteredEvents.length === 0}
                className="w-full sm:w-auto"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete {filteredEvents.length} Event(s)
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
