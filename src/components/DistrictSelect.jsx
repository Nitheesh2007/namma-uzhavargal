import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin, X } from 'lucide-react';
import { filterDistricts } from '../data/districts';

export default function DistrictSelect({
  id = 'district-input',
  value,
  onChange,
  placeholder,
  lang = 'en',
  required = true,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  const matches = useMemo(() => filterDistricts(value), [value]);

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
  }, [value]);

  function selectDistrict(districtName) {
    onChange(districtName);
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
        selectDistrict(selected.name);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div className="district-combobox" ref={containerRef}>
      <div className="district-input-wrap">
        <MapPin size={15} className="district-lead-icon" aria-hidden="true" />
        <input
          id={id}
          name="district"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls="district-suggestions-list"
          required={required}
          minLength={2}
          maxLength={80}
        />
        {value ? (
          <button
            type="button"
            className="district-clear"
            onClick={() => {
              onChange('');
              setOpen(true);
            }}
            aria-label="Clear district"
          >
            <X size={14} />
          </button>
        ) : null}
        <button
          type="button"
          className="district-toggle"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle district list"
          tabIndex={-1}
        >
          <ChevronDown size={15} className={open ? 'rotated' : ''} />
        </button>
      </div>

      {open && (
        <ul
          id="district-suggestions-list"
          className="district-dropdown"
          role="listbox"
        >
          {matches.length > 0 ? (
            matches.map((item, idx) => (
              <li key={item.name} role="option" aria-selected={value === item.name}>
                <button
                  type="button"
                  className={`district-option ${idx === activeIndex ? 'active' : ''}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectDistrict(item.name);
                  }}
                >
                  <span className="district-en">{item.name}</span>
                  <span className="district-ta">
                    {lang === 'ta' ? item.ta : item.ta}
                  </span>
                </button>
              </li>
            ))
          ) : (
            <li className="district-empty">
              {lang === 'ta'
                ? 'மாவட்டம் பட்டியலில் இல்லை — உங்கள் மாவட்டத்தைத் தொடர்ந்து உள்ளிடலாம்'
                : 'Not in preset list — you can still submit your typed district'}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
