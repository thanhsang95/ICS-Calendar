import { Button } from './Button';
import { Modal } from './Modal';
import { KeyboardShortcut, formatShortcutKey } from '../../lib/useKeyboardShortcuts';

interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
  shortcuts: KeyboardShortcut[];
}

export function KeyboardShortcutsHelp({
  isOpen,
  onClose,
  shortcuts,
}: KeyboardShortcutsHelpProps) {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Keyboard Shortcuts">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Use these keyboard shortcuts to navigate and manage events quickly.
        </p>

        <div className="space-y-2">
          {shortcuts.map((shortcut, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <span className="text-sm text-gray-700">{shortcut.description}</span>
              <kbd className="px-3 py-1 bg-white border border-gray-300 rounded shadow-sm text-sm font-mono text-gray-800">
                {formatShortcutKey(shortcut)}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-4 flex justify-end">
          <Button onClick={onClose} variant="primary">
            Got it
          </Button>
        </div>
      </div>
    </Modal>
  );
}
