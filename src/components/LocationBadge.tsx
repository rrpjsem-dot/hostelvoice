'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, RefreshCw, Radio, Navigation2, Compass } from 'lucide-react';
import { useAutoLocation, LocationData } from '@/hooks/useAutoLocation';

interface Props {
  onLocationUpdate?: (locationString: string, data?: LocationData) => void;
  autoRequest?: boolean;
  watchMode?: boolean;
  label?: string;
  variant?: 'card' | 'pill' | 'banner';
  className?: string;
}

export function LocationBadge({ 
  onLocationUpdate, 
  autoRequest = true,
  watchMode = true,
  label = "Campus Live GPS Telemetry",
  variant = 'card',
  className = "" 
}: Props) {
  const { location, loading, error, permission, requestLocation } = useAutoLocation(autoRequest, watchMode);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (location && onLocationUpdate) {
      onLocationUpdate(location.formatted, location);
    }
  }, [location, onLocationUpdate]);

  if (variant === 'pill') {
    return (
      <div 
        onClick={() => setShowDetails(!showDetails)}
        className={`cursor-pointer inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-all shadow-xs ${
          location 
            ? 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100' 
            : error 
            ? 'bg-amber-50 text-amber-900 border border-amber-300' 
            : 'bg-blue-50 text-blue-900 border border-blue-300 animate-pulse'
        } ${className}`}
        title="Click to view live GPS details"
      >
        <span className="relative flex h-2 w-2">
          {location && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${
            location ? 'bg-emerald-500' : loading ? 'bg-blue-500' : 'bg-amber-500'
          }`}></span>
        </span>

        <span className="font-bold text-[10px] tracking-wider uppercase">
          {location ? 'LIVE GPS' : loading ? 'GPS LOCATING...' : 'GPS READY'}
        </span>

        {location ? (
          <span className="font-mono text-[11px] font-semibold">
            {location.formattedShort}
          </span>
        ) : (
          <span className="text-[11px] text-gray-500">Tap to allow location</span>
        )}

        {location?.zone && (
          <span className="hidden sm:inline text-[10px] bg-emerald-200/80 text-emerald-900 font-bold px-1.5 py-0.2 rounded">
            {location.zone.split(' ')[0]}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`p-3 rounded-2xl border transition-all text-xs ${
      location 
        ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 shadow-xs' 
        : error 
        ? 'bg-amber-50 border-amber-300 text-amber-900' 
        : 'bg-blue-50 border-blue-200 text-blue-900'
    } ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            location ? 'bg-emerald-600 text-white shadow-xs' : 'bg-blue-600 text-white'
          }`}>
            <Radio className={`w-4 h-4 ${location ? 'animate-pulse' : 'animate-spin'}`} />
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-[10px] uppercase tracking-wider text-emerald-800">
                {label}
              </span>
              {location && (
                <span className="bg-emerald-200 text-emerald-900 font-bold text-[9px] px-1.5 py-0.2 rounded uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
                  Streaming Live
                </span>
              )}
            </div>

            <p className="font-mono font-bold text-xs truncate">
              {loading ? (
                <span className="flex items-center gap-1.5 text-blue-700">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Streaming live satellite coordinates...</span>
                </span>
              ) : location ? (
                <span className="text-emerald-900 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{location.formatted}</span>
                </span>
              ) : error ? (
                <span className="text-amber-800 font-sans">{error}</span>
              ) : (
                <span className="font-sans">Permission requested from browser.</span>
              )}
            </p>

            {location && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-emerald-800 pt-0.5 font-sans">
                <span className="font-semibold text-emerald-900">
                  📍 Zone: <strong>{location.zone}</strong>
                </span>
                <span>• ±{location.accuracy}m radius</span>
                <span>• Campus Offset: ~{location.distanceMeters}m</span>
                <span className="text-[10px] text-gray-500 opacity-90">({location.timestamp})</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => requestLocation()}
          disabled={loading}
          className="shrink-0 px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 text-[11px] font-bold shadow-2xs flex items-center gap-1.5 transition-all"
          title="Refresh satellite fix"
        >
          <RefreshCw className={`w-3 h-3 text-emerald-600 ${loading ? 'animate-spin' : ''}`} />
          <span>{location ? 'Refetch' : 'Allow Access'}</span>
        </button>
      </div>
    </div>
  );
}
