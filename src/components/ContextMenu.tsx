'use client';

import { useState, useRef, useEffect } from 'react';
import { Copy, RefreshCw, QrCode, Home } from 'lucide-react';
import { getIconClasses } from '@/lib/design-system';

interface ContextMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  shortcut?: string;
  disabled?: boolean;
}

interface ContextMenuProps {
  items: ContextMenuItem[];
  children: React.ReactNode;
  className?: string;
}

export default function ContextMenu({
  items,
  children,
  className = '',
}: ContextMenuProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();

    if (items.length === 0) return;

    setPosition({ x: e.clientX, y: e.clientY });
    setIsVisible(true);
  };

  const handleClick = () => {
    setIsVisible(false);
  };

  const handleItemClick = (item: ContextMenuItem) => {
    if (!item.disabled) {
      item.onClick();
    }
    setIsVisible(false);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsVisible(false);
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isVisible]);

  // Adjust menu position to stay within viewport
  useEffect(() => {
    if (isVisible && menuRef.current) {
      const menu = menuRef.current;
      const rect = menu.getBoundingClientRect();
      const { innerWidth, innerHeight } = window;

      let adjustedX = position.x;
      let adjustedY = position.y;

      // Adjust horizontal position
      if (rect.right > innerWidth) {
        adjustedX = innerWidth - rect.width - 10;
      }

      // Adjust vertical position
      if (rect.bottom > innerHeight) {
        adjustedY = innerHeight - rect.height - 10;
      }

      setPosition({ x: adjustedX, y: adjustedY });
    }
  }, [isVisible, position.x, position.y]);

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      onContextMenu={handleContextMenu}
      onClick={handleClick}
    >
      {children}

      {/* Context Menu */}
      {isVisible && (
        <div
          ref={menuRef}
          className="fixed z-50 bg-white rounded-lg shadow-xl border border-gray-200 py-2 min-w-48"
          style={{
            left: position.x,
            top: position.y,
          }}
        >
          {items.map((item, index) => (
            <button
              key={index}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
              className={`
                w-full flex items-center justify-between px-4 py-2 text-sm text-left
                ${
                  item.disabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-700 hover:bg-gray-100 cursor-pointer'
                }
                transition-colors duration-150
              `}
            >
              <div className="flex items-center space-x-3">
                {item.icon && (
                  <span
                    className={
                      item.disabled ? 'text-gray-400' : 'text-gray-500'
                    }
                  >
                    {item.icon}
                  </span>
                )}
                <span className="font-medium">{item.label}</span>
              </div>

              {item.shortcut && (
                <kbd className="px-2 py-1 text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 rounded">
                  {item.shortcut}
                </kbd>
              )}
            </button>
          ))}

          {items.length === 0 && (
            <div className="px-4 py-2 text-sm text-gray-500 italic">
              No actions available
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Predefined context menu configurations for common use cases
export const hostContextMenuItems = (actions: {
  onRefresh: () => void;
  onShowQR: () => void;
  onCopyLink: () => void;
  onGoHome: () => void;
}): ContextMenuItem[] => [
  {
    label: 'Refresh Data',
    icon: <RefreshCw className={getIconClasses('small')} />,
    onClick: actions.onRefresh,
    shortcut: 'R',
  },
  {
    label: 'Show QR Code',
    icon: <QrCode className={getIconClasses('small')} />,
    onClick: actions.onShowQR,
    shortcut: 'Q',
  },
  {
    label: 'Copy Session Link',
    icon: <Copy className={getIconClasses('small')} />,
    onClick: actions.onCopyLink,
  },
  {
    label: 'Go to Home',
    icon: <Home className={getIconClasses('small')} />,
    onClick: actions.onGoHome,
    shortcut: 'Esc',
  },
];

export const studentContextMenuItems = (actions: {
  onGoHome: () => void;
  onRefreshSession: () => void;
}): ContextMenuItem[] => [
  {
    label: 'Refresh Session',
    icon: <RefreshCw className={getIconClasses('small')} />,
    onClick: actions.onRefreshSession,
  },
  {
    label: 'Leave Session',
    icon: <Home className={getIconClasses('small')} />,
    onClick: actions.onGoHome,
    shortcut: 'Esc',
  },
];
