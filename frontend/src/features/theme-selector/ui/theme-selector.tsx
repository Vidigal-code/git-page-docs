"use client";

import { DropdownSelector } from "@/shared/ui/dropdown-selector";
import { BsSunFill } from "@/shared/ui/fallback-icons";
import { ControlIcon, type ControlIconConfig } from "@/shared/ui/control-icon";
import type { OptionSearchLabels } from "@/shared/ui/option-search";

export interface ThemeSelectorOption {
  id: string;
  name: string;
}

interface ThemeSelectorProps {
  layouts: ReadonlyArray<ThemeSelectorOption>;
  value: string;
  onChange: (themeId: string) => void;
  className?: string;
  ariaLabel?: string;
  dialogTitle?: string;
  closeLabel?: string;
  icon?: ControlIconConfig;
  /** The words of the search of the themes: with them, a site of more than one theme gets a field that filters them. */
  search?: OptionSearchLabels;
  /** Theme CSS variables forwarded to the small-screen modal (portaled to <body>). */
  themeVarsStyle?: React.CSSProperties;
}

/**
 * Theme picker: delegates to the shared theme-aware dropdown so it behaves
 * exactly like the language selector (hover dropdown on pointer-first screens,
 * centered modal on small screens) instead of the unthemed native <select>.
 */
export function ThemeSelector({
  layouts,
  value,
  onChange,
  className,
  ariaLabel,
  dialogTitle,
  closeLabel,
  icon,
  search,
  themeVarsStyle,
}: Readonly<ThemeSelectorProps>) {
  return (
    <DropdownSelector
      label={ariaLabel ?? "Theme selector"}
      dialogTitle={dialogTitle}
      closeLabel={closeLabel}
      options={layouts.map((layout) => ({ id: layout.id, label: layout.name }))}
      selectedId={value}
      onSelect={onChange}
      className={className}
      triggerIcon={icon && <ControlIcon icon={icon} fallback={<BsSunFill aria-hidden />} />}
      search={search}
      themeVarsStyle={themeVarsStyle}
    />
  );
}
