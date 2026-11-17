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
    <div className={`rounded-2xl p-4 border transition-all text-xs font-apple ${
      isAllGranted 
        ? 'bg-[#34C759]/8 border-[#34C759]/20 text-[#1D1D1F] shadow-apple-sm' 
        : 'bg-white border-[rgba(0,0,0,0.06)] text-[#1D1D1F] shadow-apple'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            isAllGranted ? 'bg-[#34C759]/15 text-[#34C759]' : 'bg-[#007AFF]/10 text-[#007AFF]'
          }`}>
            <Shield className="w-4 h-4" strokeWidth={1.75} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-[14px] tracking-tight text-[#1D1D1F]">
                {isAllGranted ? 'Device Permissions Active' : 'Privacy & Device Access (Camera & Live GPS)'}
              </h4>
            </div>
            <p className="text-[#86868B] text-[12px] leading-relaxed mt-0.5">
              Enables live photo evidence for food/cleanliness tickets, digital outpass QR verification, and geofenced campus safety.
            </p>
          </div>
        </div>

        {/* Status badges & Action button (Apple Style) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Camera Status Badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
            cameraStatus === 'granted' 
              ? 'bg-[#34C759]/10 text-[#34C759] border-[#34C759]/20' 
              : cameraStatus === 'denied' 
              ? 'bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/20' 
              : 'bg-[#E8E8ED] text-[#1D1D1F] border-[rgba(0,0,0,0.06)]'
          }`}>
            <Camera className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Camera: {cameraStatus === 'granted' ? 'Allowed' : cameraStatus === 'denied' ? 'Blocked' : 'Needed'}</span>
          </div>

          {/* Location Status Badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
            locationStatus === 'granted' 
              ? 'bg-[#34C759]/10 text-[#34C759] border-[#34C759]/20' 
              : locationStatus === 'denied' 
              ? 'bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/20' 
              : 'bg-[#E8E8ED] text-[#1D1D1F] border-[rgba(0,0,0,0.06)]'
          }`}>
            <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>GPS: {locationStatus === 'granted' ? 'Allowed' : locationStatus === 'denied' ? 'Blocked' : 'Needed'}</span>
          </div>

          {!isAllGranted && (
            <button
              onClick={requestAllPermissions}
              disabled={requesting}
              className="apple-btn-blue text-[12px] px-3.5 py-1.5 rounded-full font-semibold transition-all flex items-center gap-1 apple-press shadow-apple-sm"
            >
              <span>{requesting ? 'Authorizing...' : 'Enable Access'}</span>
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}

          <button
            onClick={() => setDismissed(true)}
            className="text-[#86868B] hover:text-[#1D1D1F] p-1.5 rounded-full hover:bg-[#E8E8ED] transition-colors apple-press"
            title="Dismiss"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
