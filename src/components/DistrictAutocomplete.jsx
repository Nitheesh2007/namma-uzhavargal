import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, X } from 'lucide-react';
import {
  DISTRICT_MAP,
  filterDistrictSuggestions,
  getDistrictLabel,
  resolveCanonicalDistrict,
} from '../utils/districts';

export default function DistrictAutocomplete({
  id,
  value,
  onChange,
  language,
  placeholder,
  noResultsText,
  hasError,
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = useId();
  const containerRef = useRef(null);

  const [query, setQuery] = useState(() => (value ? getDistrictLabel(value, language) : ''));
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Keep displayed input synced when language changes or value is reset externally
  useEffect(() => {
    if (value) {
      setQuery(getDistrictLabel(value, language));
    } else if (!isOpen) {
      setQuery('');
    }
  }, [value, language, isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const suggestions = useMemo(() => {
    // If user hasn't edited away from the selected label, show all districts on focus/chevron click
    if (value && query === getDistrictLabel(value, language)) {
      return filterDistrictSuggestions('');
    }
    return filterDistrictSuggestions(query);
  }, [query, value, language]);

  useEffect(() => {
    setActiveIndex(0);
  }, [suggestions.length, query]);

  const selectDistrict = (districtObj) => {
    onChange(districtObj.value);
    setQuery(getDistrictLabel(districtObj.value, language));
    setIsOpen(false);
  };

  const handleInputChange = (e) => {
    const nextText = e.target.value;
    setQuery(nextText);
    setIsOpen(true);

    const exact = resolveCanonicalDistrict(nextText);
    if (exact) {
      onChange(exact);
    } else if (value) {
      onChange('');
    }
  };

  const handleClear = () => {
    setQuery('');
    onChange('');
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (suggestions.length ? (prev + 1) % suggestions.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length ? (prev - 1 + suggestions.length) % suggestions.length : 0
      );
    } else if (e.key === 'Enter' && suggestions.length > 0) {
      e.preventDefault();
      const chosen = suggestions[activeIndex] || suggestions[0];
      if (chosen) selectDistrict(chosen);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const selectedCanonical = value && DISTRICT_MAP[value.toLowerCase()]?.value;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={inputId}
          name="district"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            isOpen && suggestions[activeIndex]
              ? `${listboxId}-${suggestions[activeIndex].value}`
              : undefined
          }
          autoComplete="off"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full rounded-xl border bg-white py-3 pl-10 pr-16 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            hasError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
          }`}
        />

        <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear district"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle district list"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-emerald-100 bg-white py-1.5 shadow-lg"
        >
          {suggestions.length === 0 ? (
            <li className="px-4 py-3 text-center text-xs text-slate-500">
              {noResultsText}
            </li>
          ) : (
            suggestions.map((item, idx) => {
              const isSelected = selectedCanonical === item.value;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={item.value}
                  id={`${listboxId}-${item.value}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectDistrict(item);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center justify-between px-3.5 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-950'
                      : 'text-slate-800 hover:bg-emerald-50/60'
                  }`}
                >
                  <div>
                    <span className="font-semibold">
                      {language === 'ta' ? item.ta : item.value}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      {language === 'ta' ? item.value : item.ta}
                    </span>
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-emerald-700" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
