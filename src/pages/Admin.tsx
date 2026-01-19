import { useMemo, useState } from 'react';
import {
  Download,
  AlertCircle,
  Keyboard,
  Settings2,
} from 'lucide-react';
import { FileUploader } from '../components/admin/FileUploader';
import { CalendarView } from '../components/admin/CalendarView';
import { BulkOperationsModal } from '../components/admin/BulkOperationsModal';
import { Button } from '../components/ui/Button';
import { KeyboardShortcutsHelp } from '../components/ui/KeyboardShortcutsHelp';
import { useEvents, useMetadata, useUI } from '../lib/AppContext';
import { useToast } from '../lib/ToastContext';
import { downloadICS } from '../lib/icsGenerator';
import { useKeyboardShortcuts, KeyboardShortcut } from '../lib/useKeyboardShortcuts';

export function Admin() {
  const { events } = useEvents();
  const { metadata } = useMetadata();
  const { ui } = useUI();
  const { showToast } = useToast();
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const [showBulkOps, setShowBulkOps] = useState(false);

  const handleExportICS = () => {
    try {
      downloadICS(events, metadata, 'calendar.ics');
      showToast('Calendar exported successfully', 'success');
    } catch (error) {
      showToast('Failed to export calendar', 'error');
    }
  };

  // Define keyboard shortcuts
  // handleExportICS is defined inline and captures current events/metadata via closure
  const shortcuts = useMemo<KeyboardShortcut[]>(
    () => [
      {
        key: 'e',
        ctrlKey: true,
        handler: handleExportICS,
        description: 'Export calendar as ICS',
      },
      {
        key: '/',
        ctrlKey: true,
        handler: () => setShowShortcutsHelp(true),
        description: 'Show keyboard shortcuts',
      },
    ],
    [] // Empty deps - handleExportICS captures latest values via closure
  );

  useKeyboardShortcuts(shortcuts);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">
                ICS Calendar Sync
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Manage calendar events and generate public ICS links
              </p>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowShortcutsHelp(true)}
                title="Keyboard shortcuts (Ctrl+/)"
                className="min-h-[44px] min-w-[44px]"
              >
                <Keyboard className="w-4 h-4" />
              </Button>
              {events.length > 0 && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setShowBulkOps(true)}
                    className="min-h-[44px]"
                  >
                    <Settings2 className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Bulk Operations</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleExportICS}
                    className="min-h-[44px]"
                  >
                    <Download className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Export ICS</span>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-8">
        {/* Error Display */}
        {ui.error && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2 sm:space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1 break-words">{ui.error}</p>
            </div>
          </div>
        )}

        {/* File Upload Section */}
        <section className="mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
            Upload ICS File
          </h2>
          <FileUploader />
        </section>

        {/* Calendar Section */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4 gap-2">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              Calendar ({events.length} events)
            </h2>
          </div>

          <CalendarView />
        </section>

        {/* Link Management Section - Hidden per user request */}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center space-y-1">
            <p className="text-sm text-gray-500">
              ICS Calendar Sync MVP - Built with React + Vite
            </p>
            <p className="text-xs text-gray-400">
              Developed by Sang Pham • pthanhsang95@gmail.com
            </p>
          </div>
        </div>
      </footer>

      {/* Keyboard Shortcuts Help */}
      <KeyboardShortcutsHelp
        isOpen={showShortcutsHelp}
        onClose={() => setShowShortcutsHelp(false)}
        shortcuts={shortcuts}
      />

      {/* Bulk Operations Modal */}
      <BulkOperationsModal
        isOpen={showBulkOps}
        onClose={() => setShowBulkOps(false)}
      />
    </div>
  );
}
