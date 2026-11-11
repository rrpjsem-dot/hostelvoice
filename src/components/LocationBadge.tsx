'use client';

import React, { useEffect } from 'react';
import { MapPin, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAutoLocation, LocationData } from '@/hooks/useAutoLocation';

interface Props {
  onLocationUpdate?: (locationString: string) => void;
  autoRequest?: boolean;
  label?: string;
  className?: string;
}

export function LocationBadge({ 
  onLocationUpdate, 
  autoRequest = true, 
  label = "Campus GPS Location",
  className = "" 
}: Props) {
  const { location, loading, error, permission, requestLocation } = useAutoLocation(autoRequest);

  useEffect(() => {
    if (location && onLocationUpdate) {
      onLocationUpdate(location.formatted);
    }
  }, [location, onLocationUpdate]);

  return (
    <div className={`p-2.5 rounded-xl border transition-all text-xs flex items-center justify-between gap-2 ${
      location 
        ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
        : error 
        ? 'bg-amber-50 border-amber-200 text-amber-900' 
        : 'bg-blue-50 border-blue-200 text-blue-900'
    } ${className}`}>
      <div className="flex items-center gap-2 min-w-0">
        <MapPin className={`w-4 h-4 shrink-0 ${
          location ? 'text-emerald-600' : loading ? 'text-blue-600 animate-bounce' : 'text-amber-600'
        }`} />
        
        <div className="min-w-0">
          <span className="font-bold text-[10px] uppercase tracking-wider block opacity-75">
            {label}
          </span>
          <p className="font-semibold truncate text-[11px]">
            {loading ? (
              <span className="flex items-center gap-1 text-blue-700">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Requesting location permission from browser...</span>
              </span>
            ) : location ? (
              <span className="text-emerald-800 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{location.formatted}</span>
              </span>
            ) : error ? (
              <span className="text-amber-800">{error}</span>
            ) : (
              <span>Permission needed for live location.</span>
            )}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => requestLocation()}
        disabled={loading}
        className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 text-[11px] font-bold shadow-2xs flex items-center gap-1"
        title="Refresh location"
      >
        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
        <span>{location ? 'Update' : 'Allow Access'}</span>
      </button>
    </div>
  );
}
