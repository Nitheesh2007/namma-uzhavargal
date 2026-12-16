import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Landmark, MapPin, X } from 'lucide-react';
import { getPlacesForDistrict } from '../data/districtPlaces';

export default function PlaceSelect({
  id = 'place-input',
  district,
  value,
  onChange,
  placeholder,
  lang = 'en',
  required = true,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  const allDistrictPlaces = useMemo(
    () => getPlacesForDistrict(district, ''),
    [district]
  );
  const matches = useMemo(
    () => getPlacesForDistrict(district, value),
    [district, value]
  );

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [value, district]);

  function selectPlace(label) {
    onChange(label);
    setOpen(false);
  }

  function handleKeyDown(e) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (!open || matches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter') {
      const selected = matches[activeIndex];
      if (selected) {
        e.preventDefault();
        selectPlace(selected.label);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  const quickSuggestions = allDistrictPlaces.slice(0, 6);

  return (
    <div className="place-select-wrap">
      <div className="district-combobox" ref={containerRef}>
        <div className="district-input-wrap">
          <Landmark size={15} className="district-lead-icon" aria-hidden="true" />
          <input
            id={id}
            name="village"
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              if (allDistrictPlaces.length > 0) setOpen(true);
            }}
            onFocus={() => {
              if (allDistrictPlaces.length > 0) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls="place-suggestions-list"
            required={required}
            minLength={2}
            maxLength={100}
          />
          {value ? (
            <button
              type="button"
              className="district-clear"
              onClick={() => {
                onChange('');
                if (allDistrictPlaces.length > 0) setOpen(true);
              }}
              aria-label="Clear place"
            >
              <X size={14} />
            </button>
          ) : null}
          {allDistrictPlaces.length > 0 && (
            <button
              type="button"
              className="district-toggle"
              onClick={() => setOpen((prev) => !prev)}
              aria-label="Toggle suggested places and constituencies"
              tabIndex={-1}
            >
              <ChevronDown size={15} className={open ? 'rotated' : ''} />
            </button>
          )}
        </div>

        {open && allDistrictPlaces.length > 0 && (
          <ul
            id="place-suggestions-list"
            className="district-dropdown"
            role="listbox"
          >
            {matches.length > 0 ? (
              matches.map((item, idx) => (
                <li key={item.label} role="option" aria-selected={value === item.label}>
                  <button
                    type="button"
                    className={`district-option ${idx === activeIndex ? 'active' : ''}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectPlace(item.label);
                    }}
                  >
                    <span className="district-en">{item.label}</span>
                    <span
                      className={`place-kind-pill ${
                        item.kind === 'constituency' ? 'constituency' : 'place'
                      }`}
                    >
                      {item.kind === 'constituency'
                        ? lang === 'ta'
                          ? 'தொகுதி'
                          : 'Constituency'
                        : lang === 'ta'
                          ? 'முக்கிய இடம்'
                          : 'Place'}
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="district-empty">
                {lang === 'ta'
                  ? 'பட்டியலில் இல்லை — உங்கள் கிராமம் / ஊர் பெயரைத் தொடர்ந்து உள்ளிடலாம்'
                  : 'Not in suggestions — you can submit your own village or town name'}
              </li>
            )}
          </ul>
        )}
      </div>

      {quickSuggestions.length > 0 ? (
        <div className="place-chips" aria-label="Suggested places and constituencies">
          <span className="place-chips-label">
            <MapPin size={12} />
            {lang === 'ta'
              ? `${district} முக்கிய இடங்கள் / தொகுதிகள்:`
              : `Suggested in ${district}:`}
          </span>
          <div className="place-chips-list">
            {quickSuggestions.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`place-chip ${value === item.label ? 'selected' : ''}`}
                onClick={() => selectPlace(item.label)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <small className="field-hint">
          {lang === 'ta'
            ? 'முதலில் மாவட்டத்தைத் தேர்ந்தெடுத்தால் முக்கிய இடங்கள் மற்றும் தொகுதிகள் பரிந்துரைக்கப்படும்.'
            : 'Select a district first to see constituencies and important places.'}
        </small>
      )}
    </div>
  );
}
