'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function useScanner() {
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const usbScannerInputRef = useRef<HTMLInputElement | null>(null);

  // Handle USB scanner input (as keyboard input)
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (usbScannerInputRef.current) {
      // USB scanners typically append an Enter key at the end
      if (e.key === 'Enter') {
        const input = usbScannerInputRef.current;
        const code = input.value.trim();
        if (code) {
          setScannedCode(code);
          input.value = ''; // Clear the input
        }
      }
    }
  }, []);

  // Start camera scanner
  const startCameraScanner = useCallback(async () => {
    setIsScanning(true);
    try {
      const html5Qrcode = new Html5Qrcode("reader");
      html5QrcodeRef.current = html5Qrcode;
      await html5Qrcode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          setScannedCode(decodedText);
          stopCameraScanner(); // Stop after first scan
        },
        (error) => {
          // Ignore errors, continue scanning
          console.warn(error);
        }
      );
    } catch (err) {
      console.error('Unable to start scanning', err);
      setIsScanning(false);
    }
  }, []);

  // Stop camera scanner
  const stopCameraScanner = useCallback(async () => {
    if (html5QrcodeRef.current) {
      try {
        await html5QrcodeRef.current.stop();
      } catch (err) {
        console.error('Unable to stop scanning', err);
      }
      html5QrcodeRef.current = null;
      setIsScanning(false);
    }
  }, []);

  // Reset scanned code
  const resetScannedCode = useCallback(() => {
    setScannedCode(null);
  }, []);

  // Set up USB scanner input listener
  useEffect(() => {
    if (!usbScannerInputRef.current) {
      // Create a hidden input for USB scanner
      const input = document.createElement('input');
      input.setAttribute('type', 'text');
      input.setAttribute('style', 'position: fixed; top: 0; left: 0; opacity: 0;');
      document.body.appendChild(input);
      usbScannerInputRef.current = input;
      input.addEventListener('keypress', handleKeyPress);
      return () => {
        input.removeEventListener('keypress', handleKeyPress);
        document.body.removeChild(input);
        usbScannerInputRef.current = null;
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleKeyPress]);

  return {
    scannedCode,
    setScannedCode,
    isScanning,
    startCameraScanner,
    stopCameraScanner,
    resetScannedCode,
    usbScannerInputRef,
  };
}