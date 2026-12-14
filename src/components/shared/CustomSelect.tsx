import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CaretDown, Check } from '@phosphor-icons/react';

export interface CustomSelectOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface CustomSelectProps<T extends string = string> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<CustomSelectOption<T>>;
  placeholder?: string;
  icon?: React.ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  surface?: 'canvas' | 'soft' | 'white';
  align?: 'left' | 'right';
  menuMinWidth?: number;
  className?: string;
}

interface MenuPlacement {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
}

export function CustomSelect<T extends string = string>({
  id,
  value,
  onChange,
  options,
  placeholder = 'Pilih opsi...',
  icon,
  ariaLabel,
  disabled = false,
  size = 'md',
  surface = 'canvas',
  align = 'left',
  menuMinWidth,
  className = '',
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [placement, setPlacement] = useState<MenuPlacement | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const listboxId = `${id ?? generatedId}-listbox`;

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const updatePlacement = () => {
    const trigger = triggerRef.current;
    if (!trigger) return false;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) {
      return false;
    }

    const gap = 6;
    const width = Math.min(vw - 16, Math.max(rect.width, menuMinWidth ?? 0));
    const rawLeft = align === 'right' ? rect.right - width : rect.left;
    const left = Math.max(8, Math.min(rawLeft, vw - width - 8));

    const spaceBelow = vh - rect.bottom - gap - 8;
    const spaceAbove = rect.top - gap - 8;
    const placeAbove = spaceBelow < 210 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(264, Math.max(120, placeAbove ? spaceAbove : spaceBelow));

    setPlacement(
      placeAbove
        ? { left, width, maxHeight, bottom: vh - rect.top + gap }
        : { left, width, maxHeight, top: rect.bottom + gap }
    );
    return true;
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePlacement();
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    // Scroll active item smoothly inside portal menu once mounted
    requestAnimationFrame(() => {
      const activeEl = menuRef.current?.querySelector<HTMLElement>('[data-selected="true"]');
      activeEl?.scrollIntoView({ block: 'nearest' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const handleScroll = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      if (!updatePlacement()) {
        setOpen(false);
      }
    };

    const handleResize = () => {
      updatePlacement();
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (e.key === 'Tab') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, align, menuMinWidth]);

  const moveHighlight = (delta: number) => {
    if (options.length === 0) return;
    let next = highlightedIndex;
    for (let i = 0; i < options.length; i += 1) {
      next = (next + delta + options.length) % options.length;
      if (!options[next].disabled) {
        setHighlightedIndex(next);
        const item = menuRef.current?.querySelectorAll<HTMLElement>('[role="option"]')[next];
        item?.scrollIntoView({ block: 'nearest' });
        return;
      }
    }
  };

  const commitValue = (option: CustomSelectOption<T>) => {
    if (option.disabled) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        moveHighlight(e.key === 'ArrowDown' ? 1 : -1);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (highlightedIndex >= 0 && options[highlightedIndex]) {
        commitValue(options[highlightedIndex]);
      }
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'rounded-xl px-2.5 py-1.5 text-xs font-semibold gap-1.5'
      : 'rounded-xl px-3.5 py-2.5 text-sm font-medium gap-2.5';

  const surfaceIdleClass =
    surface === 'white'
      ? 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70'
      : surface === 'soft'
        ? 'border-[#DCEAFF] bg-[#F5F9FF] text-slate-800 hover:border-[#BDD6FF] hover:bg-white'
        : 'border-[#D8E7FF] bg-[#F1F7FF] text-slate-800 hover:border-[#B5D2FF] hover:bg-[#EBF3FF]';

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`group flex w-full items-center justify-between border text-left transition-all focus:outline-none focus-visible:outline-none ${sizeClasses} ${
          open
            ? 'border-[#0B46C6] bg-white text-slate-900 ring-4 ring-[#0B46C6]/10'
            : surfaceIdleClass
        } disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {icon && (
            <span className={`shrink-0 ${surface === 'white' ? 'text-slate-400' : 'text-[#5A7BB5]'}`}>
              {icon}
            </span>
          )}
          <span className={`truncate ${selectedOption ? '' : 'text-[#6A85B2]'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <CaretDown
          size={size === 'sm' ? 14 : 15}
          weight="bold"
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-200 ${
            open
              ? 'rotate-180 text-[#0B46C6]'
              : surface === 'white'
                ? 'text-slate-400 group-hover:text-slate-600'
                : 'text-[#5A7BB5] group-hover:text-[#0B46C6]'
          }`}
        />
      </button>

      {open &&
        placement &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              left: `${placement.left}px`,
              width: `${placement.width}px`,
              top: placement.top !== undefined ? `${placement.top}px` : undefined,
              bottom: placement.bottom !== undefined ? `${placement.bottom}px` : undefined,
              maxHeight: `${placement.maxHeight}px`,
            }}
            className="cse-dropdown-menu z-[90] overflow-y-auto rounded-2xl border border-slate-200/90 bg-white/98 p-1.5 shadow-[0_18px_45px_rgba(15,23,42,0.14)] backdrop-blur-md"
          >
            <div className="space-y-0.5">
              {options.length === 0 ? (
                <div className="px-3 py-2.5 text-center text-xs text-slate-400">
                  Belum ada pilihan tersedia
                </div>
              ) : (
                options.map((option, idx) => {
                  const isSelected = option.value === value;
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      disabled={option.disabled}
                      aria-selected={isSelected}
                      data-selected={isSelected ? 'true' : undefined}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => commitValue(option)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                        size === 'sm' ? 'text-xs' : 'text-sm'
                      } ${
                        option.disabled
                          ? 'cursor-not-allowed text-slate-300'
                          : isSelected
                            ? 'bg-[#0B46C6]/[0.08] font-bold text-[#0B46C6]'
                            : isHighlighted
                              ? 'bg-slate-100 font-medium text-slate-900'
                              : 'font-medium text-slate-700 hover:bg-slate-100/90 hover:text-slate-900'
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      {isSelected && (
                        <Check
                          size={14}
                          weight="bold"
                          aria-hidden="true"
                          className="shrink-0 text-[#0B46C6]"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
