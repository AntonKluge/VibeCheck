'use client';

import { useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useShortcutHelp } from '@/lib/hooks/useKeyboardShortcuts';
import { getIconClasses } from '@/lib/design-system';

interface ShortcutItem {
  key: string;
  description: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

interface ShortcutHelperProps {
  shortcuts: ShortcutItem[];
  className?: string;
}

export default function ShortcutHelper({
  shortcuts,
  className = '',
}: ShortcutHelperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { formatShortcut } = useShortcutHelp();

  if (shortcuts.length === 0) return null;

  return (
    <>
      {/* Trigger Button - Small and Unobtrusive */}
      <button
        onClick={() => setIsOpen(true)}
        className={`p-3 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-all duration-200 backdrop-blur-sm border border-white/30 ${className}`}
        title="Keyboard shortcuts (Advanced users)"
        aria-label="Show keyboard shortcuts"
      >
        <Keyboard className="h-6 w-6" />
      </button>

      {/* Overlay Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          tabIndex={-1}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-96 overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <Keyboard className={getIconClasses('medium')} />
                <h3 className="text-lg font-semibold text-gray-900">
                  Keyboard Shortcuts
                </h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close shortcuts dialog"
              >
                <X className={getIconClasses('medium')} />
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              <p className="text-sm text-gray-600 mb-4">
                Optional shortcuts for faster navigation
              </p>

              <div className="space-y-3">
                {shortcuts.map((shortcut, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm text-gray-700">
                      {shortcut.description}
                    </span>
                    <div className="flex items-center space-x-1">
                      {/* Format keyboard shortcut */}
                      {formatShortcut({
                        key: shortcut.key,
                        ctrlKey: shortcut.ctrlKey,
                        altKey: shortcut.altKey,
                        shiftKey: shortcut.shiftKey,
                        description: shortcut.description,
                        callback: () => {},
                      })
                        .split('+')
                        .map((key, keyIndex, array) => (
                          <div key={keyIndex} className="flex items-center">
                            <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
                              {key}
                            </kbd>
                            {keyIndex < array.length - 1 && (
                              <span className="mx-1 text-gray-400">+</span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  💡 These shortcuts work when you&apos;re not typing in text
                  fields
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
