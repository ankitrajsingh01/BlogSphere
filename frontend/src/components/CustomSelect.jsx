import React, { useEffect, useMemo, useRef, useState } from 'react'

/**
 * Custom styled dropdown supporting standard selection, compact inline mode,
 * and optional searchable + custom-typed entries (allowCustom).
 */
const CustomSelect = ({
  id,
  value = '',
  onChange,
  options = [],
  disabled = false,
  placeholder = 'Select an option',
  allowCustom = false,
  customPlaceholder = 'Search or type custom category...',
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt
      ),
    [options]
  )

  const selectedOption = normalizedOptions.find((opt) => opt.value === value)
  const displayLabel = selectedOption?.label || value || placeholder

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  useEffect(() => {
    if (isOpen && allowCustom) {
      setTimeout(() => inputRef.current?.focus(), 20)
    } else if (!isOpen) {
      setSearchText('')
    }
  }, [isOpen, allowCustom])

  const filteredOptions = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    if (!q) return normalizedOptions
    return normalizedOptions.filter((opt) => opt.label.toLowerCase().includes(q))
  }, [normalizedOptions, searchText])

  const trimmedCustom = searchText.trim()
  const hasExactMatch = normalizedOptions.some(
    (opt) => opt.label.toLowerCase() === trimmedCustom.toLowerCase()
  )

  const handleSelect = (nextValue) => {
    onChange?.(nextValue)
    setIsOpen(false)
    setSearchText('')
  }

  const handleCustomSubmit = () => {
    if (!trimmedCustom) return
    const existing = normalizedOptions.find(
      (opt) => opt.label.toLowerCase() === trimmedCustom.toLowerCase()
    )
    handleSelect(existing ? existing.value : trimmedCustom)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-800 bg-slate-100/80 hover:bg-indigo-50 hover:text-[#5B3DF5] border border-slate-200/80 transition-colors cursor-pointer disabled:opacity-60'
            : `w-full px-4 py-3 text-sm text-left bg-slate-50/70 border rounded-xl flex items-center justify-between gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                isOpen
                  ? 'bg-white border-[#5B3DF5] ring-2 ring-[#5B3DF5]/15'
                  : 'border-slate-200 hover:border-indigo-300'
              }`
        }
      >
        <span className="truncate font-medium text-slate-800">{displayLabel}</span>
        <svg
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#5B3DF5]' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={`absolute ${
            compact ? 'right-0 w-36' : 'left-0 right-0'
          } mt-2 rounded-2xl bg-white border border-indigo-100 shadow-xl shadow-indigo-500/14 p-1.5 z-40 animate-fade-up`}
        >
          {allowCustom && (
            <div className="p-1.5 pb-2 border-b border-slate-100 mb-1">
              <input
                ref={inputRef}
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleCustomSubmit()
                  }
                }}
                placeholder={customPlaceholder}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-indigo-200/80 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5]"
              />
            </div>
          )}

          <div className="max-h-56 overflow-y-auto space-y-0.5" data-lenis-prevent>
            {filteredOptions.map((opt) => {
              const isSelected = opt.value === value
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full px-3 py-2 rounded-xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#F2EFFF] text-[#5B3DF5] font-semibold'
                      : 'text-slate-700 hover:bg-indigo-50/70 hover:text-slate-950 font-medium'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <svg
                      className="w-4 h-4 text-[#5B3DF5] shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                    </svg>
                  )}
                </button>
              )
            })}

            {allowCustom && trimmedCustom && !hasExactMatch && (
              <button
                type="button"
                onClick={handleCustomSubmit}
                className="w-full px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-semibold text-[#5B3DF5] bg-indigo-50/80 hover:bg-indigo-100 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span className="w-4 h-4 rounded-full bg-[#5B3DF5] text-white text-[11px] flex items-center justify-center shrink-0">
                  +
                </span>
                <span className="truncate">Use &ldquo;{trimmedCustom}&rdquo;</span>
              </button>
            )}

            {filteredOptions.length === 0 && (!allowCustom || !trimmedCustom) && (
              <p className="px-3 py-2 text-xs text-slate-400 text-center">
                No matching options
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomSelect
