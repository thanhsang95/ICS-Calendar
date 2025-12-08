import { DateSelectArg, EventClickArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { useRef, useState } from 'react';
import { useEvents } from '../../lib/AppContext';
import type { CalendarEvent } from '../../types';
import { EventForm } from './EventForm';
import { getColorConfig } from '../../lib/colorUtils';

export function CalendarView() {
  const { events, deleteEvent } = useEvents();
  const calendarRef = useRef<FullCalendar>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [selectedDates, setSelectedDates] = useState<{ start: string; end: string } | null>(null);

  // Performance optimization: removed debug logging that caused excessive console output

  // Convert CalendarEvent to FullCalendar event format
  const calendarEvents = events.map((event) => {
    // Build display title: "location: title" format
    // In your ICS files, location contains the date (e.g., "30.10")
    // and title contains the full description
    let displayTitle = event.title;

    return {
      id: event.id,
      title: displayTitle,
      start: event.start,
      end: event.end,
      backgroundColor: getEventColor(event.status, event.color),
      borderColor: getEventColor(event.status, event.color),
      textColor: getEventTextColor(event.color),
      extendedProps: {
        location: event.location,
        description: event.description,
        status: event.status,
        color: event.color,
      },
    };
  });

  function getEventColor(status: CalendarEvent['status'], color?: string): string {
    // Use Vietnamese color if available
    if (color) {
      const colorConfig = getColorConfig(color);
      if (colorConfig) {
        return colorConfig.original;
      }
    }

    // Fallback to lighter blue for events without color
    switch (status) {
      case 'CONFIRMED':
        return '#60A5FA'; // lighter blue (blue-400)
      case 'TENTATIVE':
        return '#93C5FD'; // even lighter blue (blue-300)
      case 'CANCELLED':
        return '#9CA3AF'; // gray-400
      default:
        return '#60A5FA'; // lighter blue (blue-400)
    }
  }

  function getEventTextColor(color?: string): string {
    // Special case: white events need dark text for visibility
    if (color && color.toLowerCase() === 'trắng') {
      const colorConfig = getColorConfig(color);
      if (colorConfig) {
        return colorConfig.text; // darkslategray for white events
      }
    }

    // All other colors use white text
    return '#ffffff';
  }


  function handleEventClick(clickInfo: EventClickArg) {
    const eventId = clickInfo.event.id;
    const event = events.find((e) => e.id === eventId);
    if (event) {
      setSelectedEvent(event);
      setSelectedDates(null);
      setIsFormOpen(true);
    }
  }

  function handleDateSelect(selectInfo: DateSelectArg) {
    // Open event creation modal with pre-filled dates
    setSelectedEvent(null);
    setSelectedDates({
      start: selectInfo.startStr,
      end: selectInfo.endStr,
    });
    setIsFormOpen(true);

    // Clear the selection in the calendar
    const calendarApi = calendarRef.current?.getApi();
    calendarApi?.unselect();
  }

  function handleFormClose() {
    setIsFormOpen(false);
    setSelectedEvent(null);
    setSelectedDates(null);
  }

  function handleDeleteEvent() {
    if (selectedEvent) {
      if (confirm(`Are you sure you want to delete "${selectedEvent.title}"?`)) {
        deleteEvent(selectedEvent.id);
        handleFormClose();
      }
    }
  }

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg p-2 sm:p-4 overflow-hidden">
        <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={calendarEvents}
        eventClick={handleEventClick}
        selectable={true}
        select={handleDateSelect}
        height="auto"
        editable={false}
        dayMaxEvents={3}
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          meridiem: false,
        }}
        slotLabelFormat={{
          hour: '2-digit',
          minute: '2-digit',
          meridiem: false,
        }}
        eventDisplay="block"
        displayEventTime={false}
        displayEventEnd={false}
        nowIndicator={true}
        // Mobile-optimized settings
        handleWindowResize={true}
        windowResizeDelay={100}
        stickyHeaderDates={true}
        eventMinHeight={30}
        eventShortHeight={25}
        // Touch-friendly interaction
        longPressDelay={250}
        eventLongPressDelay={250}
        selectLongPressDelay={250}
        // Responsive view options
        windowResize={() => {
          const width = window.innerWidth;
          const calendarApi = calendarRef.current?.getApi();
          if (calendarApi) {
            // On mobile, switch to week or day view for better usability
            if (width < 640 && calendarApi.view.type === 'dayGridMonth') {
              // Keep month view but with fewer visible events
              calendarApi.setOption('dayMaxEvents', 2);
            } else if (width >= 640) {
              calendarApi.setOption('dayMaxEvents', 3);
            }
          }
        }}
        eventContent={(eventInfo) => {
          return (
            <div className="fc-event-main-frame">
              <div className="fc-event-title-container">
                <div
                  className="fc-event-title fc-sticky truncate"
                  title={eventInfo.event.title}
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    display: 'block'
                  }}
                >
                  {eventInfo.event.title}
                </div>
              </div>
            </div>
          );
        }}
        />

        {/* Legend - Hidden per user request */}
      </div>

      {/* Event Form Modal */}
      <EventForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        event={selectedEvent}
        initialDates={selectedDates}
        onDelete={selectedEvent ? handleDeleteEvent : undefined}
      />
    </>
  );
}
