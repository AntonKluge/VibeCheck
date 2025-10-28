import { useEffect, useCallback } from 'react';

interface KeyboardShortcutConfig {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  callback: () => void;
  description: string;
  enabled?: boolean;
}

interface UseKeyboardShortcutsProps {
  shortcuts: KeyboardShortcutConfig[];
  enabled?: boolean;
}

/**
 * Custom hook for keyboard shortcuts - P7: Offer Shortcuts implementation
 * Enables accelerated input for advanced users while remaining optional
 */
export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger shortcuts when user is typing in input fields
      const activeElement = document.activeElement;
      if (
        activeElement &&
        (activeElement.tagName === 'INPUT' ||
          activeElement.tagName === 'TEXTAREA' ||
          (activeElement as HTMLElement).contentEditable === 'true')
      ) {
        return;
      }

      shortcuts.forEach((shortcut) => {
        if (shortcut.enabled === false) return;

        const keyMatches =
          event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatches = !!shortcut.ctrlKey === event.ctrlKey;
        const altMatches = !!shortcut.altKey === event.altKey;
        const shiftMatches = !!shortcut.shiftKey === event.shiftKey;

        if (keyMatches && ctrlMatches && altMatches && shiftMatches) {
          event.preventDefault();
          shortcut.callback();
        }
      });
    },
    [shortcuts, enabled],
  );

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, enabled]);

  return {
    shortcuts: shortcuts.filter((s) => s.enabled !== false),
  };
}

/**
 * Hook for displaying keyboard shortcuts help
 */
export function useShortcutHelp() {
  return {
    formatShortcut: (shortcut: KeyboardShortcutConfig) => {
      const keys = [];
      if (shortcut.ctrlKey) keys.push('Ctrl');
      if (shortcut.altKey) keys.push('Alt');
      if (shortcut.shiftKey) keys.push('Shift');
      keys.push(shortcut.key.toUpperCase());
      return keys.join('+');
    },
  };
}
