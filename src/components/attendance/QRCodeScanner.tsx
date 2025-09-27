import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { QrCode, Scan, AlertCircle } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface QRCodeScannerProps {
  onSuccess: (data: { method: 'qr'; sessionId: string }) => void;
  onError: (error: string) => void;
}

export const QRCodeScanner: React.FC<QRCodeScannerProps> = ({
  onSuccess,
  onError
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null);
  const scannerRef = useRef<HTMLDivElement>(null);

  const startScanning = async () => {
    try {
      const qrCodeScanner = new Html5Qrcode('qr-reader');
      setScanner(qrCodeScanner);

      await qrCodeScanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          // Mock QR code validation
          if (decodedText.startsWith('attendance-session-')) {
            const sessionId = decodedText.replace('attendance-session-', '');
            onSuccess({ method: 'qr', sessionId });
            stopScanning();
          } else {
            onError('Invalid QR code. Please scan a valid attendance QR code.');
          }
        },
        (error) => {
          // Silent error handling for scanning attempts
          console.debug('QR scan error:', error);
        }
      );

      setIsScanning(true);
    } catch (error) {
      onError('Unable to access camera. Please check camera permissions.');
    }
  };

  const stopScanning = async () => {
    if (scanner) {
      try {
        await scanner.stop();
        await scanner.clear();
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
    }
    setIsScanning(false);
    setScanner(null);
  };

  useEffect(() => {
    return () => {
      if (scanner) {
        stopScanning();
      }
    };
  }, [scanner]);

  return (
    <Card className="p-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-white mb-2">QR Code Scanner</h3>
        <p className="text-gray-400">Scan the QR code displayed by your instructor</p>
      </div>

      <div className="mb-6">
        <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden relative max-w-sm mx-auto">
          {isScanning ? (
            <div id="qr-reader" ref={scannerRef} className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <QrCode className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-500">Ready to scan</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="text-center">
        {!isScanning ? (
          <Button onClick={startScanning} size="lg">
            <Scan className="w-5 h-5 mr-2" />
            Start Scanning
          </Button>
        ) : (
          <Button onClick={stopScanning} variant="secondary" size="lg">
            Stop Scanning
          </Button>
        )}
      </div>

      <div className="mt-4 p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
        <div className="flex items-center space-x-2 text-blue-300">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">
            Make sure the QR code is clearly visible and well-lit
          </span>
        </div>
      </div>
    </Card>
  );
};