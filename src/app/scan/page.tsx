'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import QRScanner from '@/components/QRScanner';
import { MetricsClient } from '@/lib/metrics-client';

export default function ScanPage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/');
  };

  useEffect(() => {
    // Log page view for QR scanner
    MetricsClient.logPageView('qr_scanner', window.location.href);
  }, []);

  return <QRScanner onBack={handleBack} data-testid="scan-page" />;
}
