'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  altitude: number | null;
  formatted: string;
  formattedShort: string;
  zone: string;
  distanceMeters: number;
  timestamp: string;
  isLive: boolean;
}

// Campus Center Reference: Sector 4 North Tech Campus
const CAMPUS_REF = {
  latitude: 19.0760,
  longitude: 72.8777
};

// Calculate Haversine distance in meters
function getHaversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

// Determine campus zone based on distance from campus anchor
function determineCampusZone(distanceMeters: number): string {
  if (distanceMeters <= 60) {
    return 'Hostel Living Quarters (Block B)';
  } else if (distanceMeters <= 140) {
    return 'Hostel Central Mess & Kitchen';
  } else if (distanceMeters <= 280) {
    return 'Hostel Main Gate Perimeter';
  } else {
    return `Outside Campus (${distanceMeters}m away)`;
  }
}

export function useAutoLocation(autoRequest: boolean = false, watchMode: boolean = false) {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'prompt' | 'granted' | 'denied' | 'unknown'>('prompt');
  const watchIdRef = useRef<number | null>(null);

  const processPosition = useCallback((pos: GeolocationPosition): LocationData => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const acc = Math.round(pos.coords.accuracy);
    const speed = pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : null; // km/h
    const heading = pos.coords.heading ? Math.round(pos.coords.heading) : null;
    const altitude = pos.coords.altitude ? Math.round(pos.coords.altitude) : null;

    const distanceMeters = getHaversineDistanceMeters(lat, lng, CAMPUS_REF.latitude, CAMPUS_REF.longitude);
    const zone = determineCampusZone(distanceMeters);

    const formatted = `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E (±${acc}m accuracy) [${zone}]`;
    const formattedShort = `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;

    const data: LocationData = {
      latitude: lat,
      longitude: lng,
      accuracy: acc,
      speed,
      heading,
      altitude,
      formatted,
      formattedShort,
      zone,
      distanceMeters,
      timestamp: new Date().toLocaleTimeString(),
      isLive: true
    };

    setLocation(data);
    setPermission('granted');
    setLoading(false);
    return data;
  }, []);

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
          const data = processPosition(pos);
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
          maximumAge: 5000
        }
      );
    });
  }, [processPosition]);

  useEffect(() => {
    // Check permission status
    if (typeof window !== 'undefined' && navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' as any }).then(status => {
        setPermission(status.state as any);
        status.onchange = () => setPermission(status.state as any);
      }).catch(() => {});
    }

    if (autoRequest) {
      if (typeof window !== 'undefined' && navigator.geolocation && watchMode) {
        setLoading(true);
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            processPosition(pos);
          },
          (err) => {
            console.warn("Live GPS watch warning:", err);
            // Fallback to one-shot
            requestLocation();
          },
          {
            enableHighAccuracy: true,
            maximumAge: 3000,
            timeout: 10000
          }
        );
      } else {
        requestLocation();
      }
    }

    return () => {
      if (watchIdRef.current !== null && typeof window !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [autoRequest, watchMode, processPosition, requestLocation]);

  return {
    location,
    loading,
    error,
    permission,
    requestLocation
  };
}
