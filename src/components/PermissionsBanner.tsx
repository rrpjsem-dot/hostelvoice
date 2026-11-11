'use client';

import React, { useState, useEffect } from 'react';
import { Camera, MapPin, CheckCircle2, Shield, AlertCircle, X, ChevronRight } from 'lucide-react';

export function PermissionsBanner() {
  const [cameraStatus, setCameraStatus] = useState<'prompt' | 'granted' | 'denied' | 'unknown'>('prompt');
  const [locationStatus, setLocationStatus] = useState<'prompt' | 'granted' | 'denied' | 'unknown'>('prompt');
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    if (typeof window === 'undefined') return;

    // Check camera permission if query API is supported
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const camPerm = await navigator.permissions.query({ name: 'camera' as any });
        setCameraStatus(camPerm.state as any);
        camPerm.onchange = () => setCameraStatus(camPerm.state as any);
      } catch (e) {
        setCameraStatus('prompt');
      }

      try {
        const geoPerm = await navigator.permissions.query({ name: 'geolocation' as any });
        setLocationStatus(geoPerm.state as any);
        geoPerm.onchange = () => setLocationStatus(geoPerm.state as any);
      } catch (e) {
        setLocationStatus('prompt');
      }
    }
  };

  const requestAllPermissions = async () => {
    setRequesting(true);

    // 1. Request Camera Access
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setCameraStatus('granted');
        // Stop stream immediately after acquiring permission
        stream.getTracks().forEach(track => track.stop());
      }
    } catch (err: any) {
      console.warn("Camera permission request:", err);
      setCameraStatus('denied');
    }

    // 2. Request Geolocation Access
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationStatus('granted');
            setCurrentCoords({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
            setRequesting(false);
          },
          (err) => {
            console.warn("Location permission request:", err);
            setLocationStatus('denied');
            setRequesting(false);
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      }
    } catch (err) {
      setLocationStatus('denied');
      setRequesting(false);
    }
  };

  if (dismissed) return null;

  const isAllGranted = cameraStatus === 'granted' && locationStatus === 'granted';

  return (
    <div className={`rounded-2xl p-4 border transition-all text-xs shadow-xs ${
      isAllGranted 
        ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
        : 'bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white border-blue-800'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            isAllGranted ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white'
          }`}>
            <Shield className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm">
                {isAllGranted ? '✓ Device Permissions Active' : 'Enable Device Access (Camera & Live GPS Location)'}
              </h4>
            </div>
            <p className={isAllGranted ? 'text-emerald-700 text-[11px]' : 'text-gray-300 text-[11px]'}>
              Used for <strong>live photo proof of food/cleanliness grievances</strong>, <strong>gate QR code verification</strong>, and <strong>campus boundary detection</strong>.
            </p>
          </div>
        </div>

        {/* Status badges & Action button */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Camera Status Badge */}
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
            cameraStatus === 'granted' 
              ? 'bg-emerald-100 text-emerald-800' 
              : cameraStatus === 'denied' 
              ? 'bg-red-100 text-red-800' 
              : 'bg-white/10 text-white'
          }`}>
            <Camera className="w-3.5 h-3.5" />
            <span>Camera: {cameraStatus === 'granted' ? 'Allowed' : cameraStatus === 'denied' ? 'Blocked' : 'Needed'}</span>
          </div>

          {/* Location Status Badge */}
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
            locationStatus === 'granted' 
              ? 'bg-emerald-100 text-emerald-800' 
              : locationStatus === 'denied' 
              ? 'bg-red-100 text-red-800' 
              : 'bg-white/10 text-white'
          }`}>
            <MapPin className="w-3.5 h-3.5" />
            <span>Location: {locationStatus === 'granted' ? 'Allowed' : locationStatus === 'denied' ? 'Blocked' : 'Needed'}</span>
          </div>

          {!isAllGranted && (
            <button
              onClick={requestAllPermissions}
              disabled={requesting}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-xs flex items-center gap-1"
            >
              <span>{requesting ? 'Requesting...' : 'Allow Browser Access'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => setDismissed(true)}
            className="text-gray-400 hover:text-white p-1 rounded-md"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
