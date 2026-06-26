import { useEffect, useMemo, useRef, useState } from 'react';
import { Dropdown, Form } from 'react-bootstrap';

export interface MultiSelectOption {
  value: string | number;
  label: string;
}

interface MultiSelectDropdownProps {
  options: MultiSelectOption[];
  value: Array<string | number>;
  onChange: (value: Array<string | number>) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  emptyMessage?: string;
}

export default function MultiSelectDropdown({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  disabled = false,
  id = 'multi-select-dropdown',
  emptyMessage = 'No options available',
}: MultiSelectDropdownProps) {
  const [show, setShow] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const selectedSet = useMemo(() => new Set(value.map(String)), [value]);
  const allSelected = options.length > 0 && options.every((opt) => selectedSet.has(String(opt.value)));
  const someSelected = value.length > 0 && !allSelected;

  const displayLabel = useMemo(() => {
    if (value.length === 0) return placeholder;
    if (allSelected && options.length > 0) return `All selected (${options.length})`;
    if (value.length === 1) {
      const match = options.find((opt) => String(opt.value) === String(value[0]));
      return match?.label ?? placeholder;
    }
    return `${value.length} selected`;
  }, [value, options, placeholder, allSelected]);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  useEffect(() => {
    if (!show) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShow(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [show]);

  const toggleOption = (optionValue: string | number) => {
    const key = String(optionValue);
    if (selectedSet.has(key)) {
      onChange(value.filter((v) => String(v) !== key));
      return;
    }
    onChange([...value, optionValue]);
  };

  const handleSelectAll = () => {
    if (allSelected) {
      onChange([]);
      return;
    }
    onChange(options.map((opt) => opt.value));
  };

  const handleClear = () => onChange([]);

  return (
    <div ref={containerRef} className="ls-multi-select">
      <Dropdown show={show} onToggle={(next) => !disabled && setShow(next)} autoClose="outside">
        <Dropdown.Toggle
          variant="outline-secondary"
          id={id}
          disabled={disabled}
          className={`ls-multi-select-toggle w-100 text-start d-flex align-items-center justify-content-between${
            value.length > 0 ? ' has-selection' : ''
          }`}
        >
          <span className="text-truncate">{displayLabel}</span>
          <i className="bi bi-chevron-down ms-2 flex-shrink-0" />
        </Dropdown.Toggle>
        <Dropdown.Menu className="ls-multi-select-menu p-0 w-100" renderOnMount>
          {options.length === 0 ? (
            <div className="text-muted small px-3 py-2">{emptyMessage}</div>
          ) : (
            <>
              <div className="ls-multi-select-header">
                <Form.Check
                  type="checkbox"
                  id={`${id}-select-all`}
                  label="Select all"
                  checked={allSelected}
                  ref={selectAllRef}
                  onChange={handleSelectAll}
                  className="mb-0 fw-semibold"
                />
                {value.length > 0 && (
                  <button type="button" className="btn btn-link btn-sm p-0" onClick={handleClear}>
                    Clear
                  </button>
                )}
              </div>
              <div className="ls-multi-select-options">
                {options.map((opt) => {
                  const checked = selectedSet.has(String(opt.value));
                  return (
                    <label key={String(opt.value)} className="ls-multi-select-option">
                      <Form.Check
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOption(opt.value)}
                        label={opt.label}
                        className="mb-0"
                      />
                    </label>
                  );
                })}
              </div>
            </>
          )}
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
}
