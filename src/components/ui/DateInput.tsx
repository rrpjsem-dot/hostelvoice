'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
  id?: string;
  name?: string;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseIsoDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, month, day);
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) {
    return null;
  }
  return d;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function DateInput({
  value,
  onChange,
  label,
  placeholder = 'YYYY-MM-DD',
  required = false,
  disabled = false,
  min,
  max,
  id,
  name,
  className = '',
  inputClassName = '',
  labelClassName = ''
}: DateInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initialParsed = parseIsoDate(value) || new Date();
  const [viewYear, setViewYear] = useState<number>(initialParsed.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialParsed.getMonth());

  // Sync calendar cursor when value changes externally
  useEffect(() => {
    const parsed = parseIsoDate(value);
    if (parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, [value]);

  // Outside click and Escape key handlers
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const togglePopover = () => {
    if (disabled) return;
    setIsOpen(prev => !prev);
  };

  const handleOpenPopover = () => {
    if (disabled) return;
    setIsOpen(true);
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const today = new Date();
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const isDateDisabled = (iso: string) => {
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return false;
  };

  const handleSelectDay = (day: number) => {
    const iso = toIsoDate(viewYear, viewMonth, day);
    if (isDateDisabled(iso)) return;
    onChange(iso);
    setIsOpen(false);
  };

  const yearOptions: number[] = [];
  for (let y = 1950; y <= 2035; y++) {
    yearOptions.push(y);
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className={labelClassName || 'block text-xs font-semibold text-slate-700 mb-1'}
        >
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Input box with embedded right-side calendar icon trigger */}
      <div className="relative flex items-center">
        <input
          id={id}
          name={name}
          type="text"
          required={required}
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          onClick={handleOpenPopover}
          onFocus={handleOpenPopover}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full border border-slate-300 rounded-xl pl-3 pr-10 py-2 text-xs sm:text-sm font-mono text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all cursor-pointer ${
            disabled ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''
          } ${inputClassName}`}
          autoComplete="off"
        />

        <button
          type="button"
          disabled={disabled}
          onClick={togglePopover}
          aria-label="Open calendar date picker"
          title="Pick date (YYYY-MM-DD)"
          className="absolute right-2 inset-y-1 px-1.5 rounded-lg flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
        >
          <span className="sr-only">🗓️</span>
          <CalendarIcon className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      {/* Interactive Calendar Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Calendar date picker"
          className="absolute left-0 mt-1.5 z-50 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3.5 text-xs select-none animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header: Month / Year Quick Nav */}
          <div className="flex items-center justify-between gap-1.5 pb-2.5 border-b border-slate-100">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="px-1.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 font-bold text-xs outline-none focus:border-blue-500 cursor-pointer"
                aria-label="Select Month"
              >
                {MONTH_NAMES.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName.slice(0, 3)}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="px-1.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 font-mono font-bold text-xs outline-none focus:border-blue-500 cursor-pointer"
                aria-label="Select Year"
              >
                {yearOptions.map(yr => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 pt-2.5 pb-1 text-center text-[10px] font-bold text-slate-400 uppercase">
            {WEEKDAYS.map(day => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstWeekday }).map((_, emptyIdx) => (
              <div key={`empty-${emptyIdx}`} className="h-8" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = toIsoDate(viewYear, viewMonth, dayNum);
              const isSelected = value === iso;
              const isToday = iso === todayIso;
              const disabledDay = isDateDisabled(iso);

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabledDay}
                  onClick={() => handleSelectDay(dayNum)}
                  className={`h-8 w-full rounded-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${
                    disabledDay
                      ? 'text-slate-300 cursor-not-allowed'
                      : isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : isToday
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200 hover:bg-blue-100'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          {/* Footer Shortcuts */}
          <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-slate-100 text-[11px]">
            <button
              type="button"
              onClick={() => {
                if (!isDateDisabled(todayIso)) {
                  onChange(todayIso);
                  setIsOpen(false);
                }
              }}
              className="text-blue-600 hover:text-blue-800 font-bold px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
            >
              Today ({todayIso})
            </button>

            <div className="flex items-center gap-1">
              {value && !required && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setIsOpen(false);
                  }}
                  className="text-slate-500 hover:text-rose-600 font-semibold px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
