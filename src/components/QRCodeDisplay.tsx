'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, Copy, Check } from 'lucide-react';
import { generateQRCode, getSessionUrl } from '@/lib/utils';

interface QRCodeDisplayProps {
  sessionId: string;
  onClose: () => void;
}

export default function QRCodeDisplay({
  sessionId,
  onClose,
}: QRCodeDisplayProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const sessionUrl = getSessionUrl(sessionId);

  useEffect(() => {
    generateQRCode(sessionId).then(setQrDataUrl);
  }, [sessionId]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(sessionUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      data-testid="qr-code-modal"
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-8"
        style={{
          boxShadow:
            '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
        }}
      >
        <div className="relative text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Share Class</h2>
          <button
            onClick={onClose}
            data-testid="close-modal-btn"
            className="absolute top-0 right-0 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg"
            title="Close (Esc)"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="text-center space-y-6">
          {/* Hero Session Code */}
          <div className="space-y-3">
            <div
              onClick={handleCopyCode}
              data-testid="session-code-card"
              className="bg-purple-50 border-2 border-purple-100 rounded-2xl p-6 cursor-pointer hover:bg-purple-100 transition-colors group"
            >
              <div
                className="text-5xl font-bold font-mono text-purple-700 tracking-[0.1em] mb-2"
                data-testid="session-code"
              >
                {sessionId}
              </div>
              <div className="flex items-center justify-center space-x-2 text-purple-600">
                {codeCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span className="text-sm font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span className="text-sm font-medium">Tap to copy</span>
                  </>
                )}
              </div>
            </div>
            <p className="text-gray-500 text-sm">
              Students enter this code to join
            </p>
          </div>

          {/* QR Code */}
          <div className="space-y-3">
            <div
              className="w-full aspect-square mx-auto bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-center"
              data-testid="qr-code-container"
            >
              {qrDataUrl ? (
                <Image
                  src={qrDataUrl}
                  alt="Session QR Code"
                  width={240}
                  height={240}
                  data-testid="qr-code-image"
                  className="rounded-lg w-full h-full object-contain"
                />
              ) : (
                <div
                  className="animate-spin rounded-full h-8 w-8 border-2 border-purple-600 border-t-transparent"
                  data-testid="qr-loading"
                ></div>
              )}
            </div>
            <p className="text-gray-500 text-sm">Or scan with camera</p>
          </div>

          {/* Link Copy */}
          <button
            onClick={handleCopyLink}
            data-testid="copy-link-btn"
            className="w-full bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-lg p-3 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <span className="text-gray-700 text-sm font-mono truncate">
                {sessionUrl}
              </span>
              <div className="flex items-center space-x-1 text-gray-600">
                {linkCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span className="text-xs font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span className="text-xs font-medium">Copy</span>
                  </>
                )}
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
