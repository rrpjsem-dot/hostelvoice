'use client';

import { useState, useEffect, useCallback } from 'react';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  formatted: string;
  timestamp: string;
}

export function useAutoLocation(autoRequest: boolean = false) {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'prompt' | 'granted' | 'denied' | 'unknown'>('prompt');

  const requestLocation = useCallback((): Promise<LocationData | null> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        const errMsg = "Geolocation is not supported by your browser.";
        setError(errMsg);
        resolve(null);
        return;
      }

      setLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acc = Math.round(pos.coords.accuracy);
          const formatted = `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E (±${acc}m accuracy)`;

          const data: LocationData = {
            latitude: lat,
            longitude: lng,
            accuracy: acc,
            formatted,
            timestamp: new Date().toLocaleTimeString()
          };

          setLocation(data);
          setPermission('granted');
          setLoading(false);
          resolve(data);
        },
        (err) => {
          setLoading(false);
          setPermission('denied');
          let errMsg = "Unable to retrieve your location.";
          if (err.code === err.PERMISSION_DENIED) {
            errMsg = "Location permission was denied. Tap the location icon in your browser address bar to allow access.";
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            errMsg = "Location information is unavailable.";
          } else if (err.code === err.TIMEOUT) {
            errMsg = "Location request timed out.";
          }
          setError(errMsg);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000
        }
      );
    });
  }, []);

  useEffect(() => {
    // Check permission status
    if (typeof window !== 'undefined' && navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' as any }).then(status => {
        setPermission(status.state as any);
        status.onchange = () => setPermission(status.state as any);
      }).catch(() => {});
    }

    if (autoRequest) {
      requestLocation();
    }
  }, [autoRequest, requestLocation]);

  return {
    location,
    loading,
    error,
    permission,
    requestLocation
  };
}
