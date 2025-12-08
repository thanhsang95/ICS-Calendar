import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useEvents, useMetadata } from '../../lib/AppContext';
import { createEvent } from '../../lib/eventStore';
import type { CalendarEvent, EventFormData } from '../../types';

interface EventFormProps {
  isOpen: boolean;
  onClose: () => void;
  event?: CalendarEvent | null;
  initialDates?: { start: string; end: string } | null;
  onDelete?: () => void;
}

export function EventForm({ isOpen, onClose, event, initialDates, onDelete }: EventFormProps) {
  const { addEvent, updateEvent } = useEvents();
  const { metadata } = useMetadata();

  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    start: '',
    end: '',
    location: '',
    description: '',
    status: 'CONFIRMED',
  });

  // Initialize form with event data if editing
  useEffect(() => {
    // Only initialize when modal is opened (isOpen is true)
    if (!isOpen) return;

    if (event) {
      // Convert UTC ISO strings to local datetime-local format
      const startDate = new Date(event.start);
      const endDate = new Date(event.end);

      setFormData({
        title: event.title,
        start: format(startDate, "yyyy-MM-dd'T'HH:mm"),
        end: format(endDate, "yyyy-MM-dd'T'HH:mm"),
        location: event.location || '',
        description: event.description || '',
        status: event.status,
      });
    } else if (initialDates) {
      // Use provided dates from calendar selection
      const startDate = new Date(initialDates.start);
      const endDate = new Date(initialDates.end);

      // If end date is at 00:00 (midnight), it means the user selected a day
      // Set end time to 23:59 of the previous day (same day as start)
      if (endDate.getHours() === 0 && endDate.getMinutes() === 0) {
        endDate.setTime(endDate.getTime() - 60000); // Subtract 1 minute (from 00:00 to 23:59 previous day)
      }

      setFormData({
        title: '',
        start: format(startDate, "yyyy-MM-dd'T'HH:mm"),
        end: format(endDate, "yyyy-MM-dd'T'HH:mm"),
        location: '',
        description: '',
        status: 'CONFIRMED',
      });
    } else {
      // Reset form for new event
      const now = new Date();
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

      setFormData({
        title: '',
        start: format(now, "yyyy-MM-dd'T'HH:mm"),
        end: format(oneHourLater, "yyyy-MM-dd'T'HH:mm"),
        location: '',
        description: '',
        status: 'CONFIRMED',
      });
    }
  }, [event, initialDates, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Convert datetime-local to ISO 8601 UTC
    const startUTC = new Date(formData.start).toISOString();
    const endUTC = new Date(formData.end).toISOString();

    if (event) {
      // Update existing event
      const updatedEvent: CalendarEvent = {
        ...event,
        title: formData.title,
        start: startUTC,
        end: endUTC,
        location: formData.location || undefined,
        description: formData.description || undefined,
        status: formData.status,
        lastModified: new Date().toISOString(),
      };
      updateEvent(updatedEvent);
    } else {
      // Create new event
      const newEvent = createEvent(
        formData.title,
        startUTC,
        endUTC,
        metadata.domain,
        {
          location: formData.location || undefined,
          description: formData.description || undefined,
          status: formData.status,
        }
      );
      addEvent(newEvent);
    }

    onClose();
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={event ? 'Edit Event' : 'Add New Event'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Event title"
          />
        </div>

        {/* Start & End Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="start"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Start Time *
            </label>
            <input
              type="datetime-local"
              id="start"
              name="start"
              value={formData.start}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="end"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              End Time *
            </label>
            <input
              type="datetime-local"
              id="end"
              name="end"
              value={formData.end}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Event location"
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Event description"
          />
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="CONFIRMED">Confirmed</option>
            <option value="TENTATIVE">Tentative</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-between pt-4 gap-3">
          <div className="order-2 sm:order-1">
            {event && onDelete && (
              <Button
                variant="danger"
                onClick={onDelete}
                type="button"
                className="w-full sm:w-auto min-h-[44px]"
              >
                Delete Event
              </Button>
            )}
          </div>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 order-1 sm:order-2">
            <Button
              variant="secondary"
              onClick={onClose}
              type="button"
              className="w-full sm:w-auto min-h-[44px]"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              className="w-full sm:w-auto min-h-[44px]"
            >
              {event ? 'Update Event' : 'Create Event'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
