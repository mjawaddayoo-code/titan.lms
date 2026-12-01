import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, ScanLine } from 'lucide-react';
import Card from '../common/Card.jsx';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import Input from '../common/Input.jsx';

// Real camera QR scanner: opens getUserMedia, draws each video frame to a
// hidden canvas, and runs jsQR against the pixel data on a loop. When a QR
// code is decoded, its raw string payload (the signed qrToken produced by
// backend/utils/generateQR.js -> generateQrImage) is passed to onQrDetect.
// The "no camera" manual-entry box calls onManualSubmit with the
// human-readable printed ID instead - the backend resolves either one the
// same way (see attendanceController.resolveSubject).
export default function QRScanner({ onQrDetect, onManualSubmit, placeholder = 'Enter ID (e.g. ST-1024)' }) {
  const [manualId, setManualId] = useState('');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastDecodedRef = useRef({ value: null, at: 0 });

  const scanFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });
      if (code && code.data) {
        // Debounce: the same code sitting in frame for multiple ticks
        // should only fire once every 2s, not spam the lookup endpoint.
        const now = Date.now();
        if (code.data !== lastDecodedRef.current.value || now - lastDecodedRef.current.at > 2000) {
          lastDecodedRef.current = { value: code.data, at: now };
          onQrDetect(code.data);
        }
      }
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  };

  async function enableCamera() {
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
    } catch (e) {
      setCameraError(true);
    }
  }

  useEffect(() => {
    if (cameraOn) {
      rafRef.current = requestAnimationFrame(scanFrame);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraOn]);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <Card className="p-6">
      <div className="text-center mb-4">
        <p className="text-sm font-semibold text-titan-text">Scan QR Code</p>
        <p className="text-xs mt-1 text-titan-sub">Align the QR code inside the box</p>
      </div>
      <div className="mx-auto w-56 h-56 rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden border-titan-accent bg-titan-bg">
        {cameraOn ? (
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        ) : (
          <ScanLine size={40} className="text-titan-accent" />
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <div className="flex justify-center mt-4">
        {!cameraOn ? (
          <Button variant="outline" size="sm" onClick={enableCamera}>
            <Camera size={14} /> Enable Camera
          </Button>
        ) : (
          <Badge tone="success">Camera live — point at a QR code</Badge>
        )}
      </div>
      {cameraError && (
        <p className="text-xs text-center mt-2 text-titan-danger">Camera unavailable — use manual entry below.</p>
      )}

      <div className="mt-6 pt-5 border-t border-titan-border">
        <p className="text-xs font-medium mb-2 text-titan-sub">No camera access? Enter the ID printed on the card</p>
        <div className="flex gap-2">
          <Input
            placeholder={placeholder}
            value={manualId}
            onChange={(e) => setManualId(e.target.value)}
            className="flex-1"
          />
          <Button onClick={() => manualId && onManualSubmit(manualId.trim())} disabled={!manualId}>
            Look Up
          </Button>
        </div>
      </div>
    </Card>
  );
}
