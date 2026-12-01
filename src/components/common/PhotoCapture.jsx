import React, { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Upload, User, X } from 'lucide-react';
import Button from './Button.jsx';
import { useToast } from '../../hooks/useToast.js';
import { uploadPhoto } from '../../services/uploadService.js';

// Photo capture widget used on Add/Edit Student and Add/Edit Teacher forms.
// Lets the admin either snap a photo straight from a webcam or pick a file,
// uploads it immediately via POST /api/uploads/photo, and reports the
// resulting hosted URL back to the parent form through onChange(url).
export default function PhotoCapture({ value, onChange }) {
  const toast = useToast();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => stopCamera, []); // stop the camera if the form unmounts

  const openCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      // videoRef isn't mounted until cameraOpen flips true, so wait a tick
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 0);
    } catch (err) {
      setCameraError('Could not access the camera. Check browser permissions, or upload a photo file instead.');
    }
  };

  const uploadBlob = async (blob) => {
    setUploading(true);
    try {
      const res = await uploadPhoto(blob);
      onChange(res.url);
      toast('Photo uploaded');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    // Center-crop to a square so every ID card photo has a consistent frame.
    ctx.drawImage(
      video,
      (video.videoWidth - size) / 2,
      (video.videoHeight - size) / 2,
      size,
      size,
      0,
      0,
      size,
      size
    );

    canvas.toBlob(
      (blob) => {
        stopCamera();
        uploadBlob(new File([blob], 'capture.jpg', { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.92
    );
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadBlob(file);
    e.target.value = '';
  };

  return (
    <div>
      <span className="block text-xs font-medium mb-1.5 text-titan-sub">Photo</span>

      {cameraOpen ? (
        <div className="rounded-lg border border-titan-border overflow-hidden bg-black">
          <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-square object-cover scale-x-[-1]" />
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex justify-center gap-2 p-2.5 bg-titan-card">
            <Button type="button" size="sm" onClick={capture} loading={uploading}>
              <Camera size={14} /> Capture
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={stopCamera}>
              <X size={14} /> Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full border border-titan-border bg-titan-bg flex items-center justify-center overflow-hidden shrink-0">
            {value ? (
              <img src={value} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <User size={22} className="text-titan-sub" />
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={openCamera} disabled={uploading}>
                <Camera size={14} /> Use Camera
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} loading={uploading}>
                <Upload size={14} /> Upload
              </Button>
              {value && (
                <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
                  <RotateCcw size={14} /> Remove
                </Button>
              )}
            </div>
            {cameraError && <span className="text-xs text-titan-danger">{cameraError}</span>}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </div>
      )}
    </div>
  );
}
