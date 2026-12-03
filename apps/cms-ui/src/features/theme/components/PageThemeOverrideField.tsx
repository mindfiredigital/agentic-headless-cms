import React from 'react';
import { Palette, Sparkles, Sliders, Globe } from 'lucide-react';
import type {
  PageThemeOverrideFieldProps,
  PageThemeSettings,
  ThemeColorFieldKey,
  ThemePresetId,
} from '../types/theme.types';
import {
  DEFAULT_CUSTOM_THEME_COLORS,
  THEME_COLOR_FIELDS,
  THEME_PRESETS,
} from '../constants/theme.constants';

export type { PageThemeOverrideFieldProps };

const MODE_OPTIONS: Array<{
  mode: PageThemeSettings['mode'];
  label: string;
  title: string;
  Icon: typeof Globe;
}> = [
  { mode: 'inherit', label: 'Inherit', title: 'Inherit Site Theme', Icon: Globe },
  { mode: 'preset', label: 'Preset', title: 'Use Theme Preset', Icon: Sparkles },
  { mode: 'custom', label: 'Custom', title: 'Custom Page Overrides', Icon: Sliders },
];

export const PageThemeOverrideField: React.FC<PageThemeOverrideFieldProps> = ({
  value = { mode: 'inherit' },
  globalPresetName = 'Modern Minimal',
  customTemplates = [],
  onChange,
}) => {
  const currentMode = value.mode || 'inherit';

  const handleModeChange = (mode: PageThemeSettings['mode']) => {
    if (mode === 'inherit') {
      onChange({ mode: 'inherit' });
    } else if (mode === 'preset') {
      onChange({
        mode: 'preset',
        presetId: value.presetId || 'dark-tech',
      });
    } else {
      onChange({
        mode: 'custom',
        overrides: value.overrides || {
          colors: {
            primary: DEFAULT_CUSTOM_THEME_COLORS.primary,
            accent: DEFAULT_CUSTOM_THEME_COLORS.accent,
            background: DEFAULT_CUSTOM_THEME_COLORS.background,
          },
        },
      });
    }
  };

  const updateColor = (key: ThemeColorFieldKey, color: string) => {
    onChange({
      ...value,
      mode: 'custom',
      overrides: {
        ...(value.overrides || {}),
        colors: {
          ...(value.overrides?.colors || {}),
          [key]: color,
        },
      },
    });
  };

  return (
    <div className="rounded-xl border border-border bg-card p-3.5 space-y-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/15 shrink-0">
          <Palette size={15} />
        </span>
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-foreground leading-tight">
            Theme &amp; Page Styling
          </h4>
          <p className="text-xs text-muted-foreground leading-tight mt-0.5 truncate">
            Page-level styling override
          </p>
        </div>
      </div>

      {/* Mode Switcher Segmented Control */}
      <div
        role="tablist"
        aria-label="Page theme mode"
        className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-muted/70 p-1 text-[11px]"
      >
        {MODE_OPTIONS.map(({ mode, label, title, Icon }) => {
          const isActive = currentMode === mode;
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleModeChange(mode)}
              title={title}
              className={`flex min-w-0 items-center justify-center gap-1 px-1.5 py-1.5 rounded-md font-medium transition-all border ${
                isActive
                  ? 'bg-background text-foreground shadow-sm border-border/80'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={12} className="shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode 1: Inherit View */}
      {currentMode === 'inherit' && (
        <div className="rounded-lg border border-border/70 bg-muted/30 p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground font-medium">
              Site Theme
            </span>
            <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-semibold truncate max-w-[140px]">
              {globalPresetName}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Inherits typography, layout margins, and colors from Site Theme.
          </p>
        </div>
      )}

      {/* Mode 2: Preset / Template View */}
      {currentMode === 'preset' && (
        <div className="space-y-1.5">
          <label
            htmlFor="page-theme-preset-select"
            className="text-xs font-medium text-muted-foreground block"
          >
            Theme Template
          </label>
          <select
            id="page-theme-preset-select"
            value={value.presetId || 'dark-tech'}
            onChange={(e) =>
              onChange({
                mode: 'preset',
                presetId: e.target.value as ThemePresetId,
              })
            }
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
          >
            {customTemplates.length > 0 && (
              <optgroup label="My Custom Templates">
                {customTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Custom)
                  </option>
                ))}
              </optgroup>
            )}

            <optgroup label="Curated Presets">
              {Object.values(THEME_PRESETS)
                .filter((p) => p.presetId !== 'custom')
                .map((p) => (
                  <option key={p.presetId} value={p.presetId}>
                    {p.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>
      )}

      {/* Mode 3: Custom View */}
      {currentMode === 'custom' && (
        <div className="space-y-2">
          {THEME_COLOR_FIELDS.map(({ key, label, defaultValue }) => {
            const colorValue = value.overrides?.colors?.[key] || defaultValue;
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg border border-border bg-muted/20 cursor-pointer hover:border-border/90 hover:bg-muted/35 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="color"
                    aria-label={`${label} color`}
                    value={colorValue}
                    onChange={(e) => updateColor(key, e.target.value)}
                    className="h-6 w-6 rounded border border-border cursor-pointer bg-transparent shrink-0 p-0"
                  />
                  <span className="text-xs font-medium text-foreground truncate">
                    {label}
                  </span>
                </div>
                <span className="text-xs font-mono text-muted-foreground uppercase shrink-0">
                  {colorValue}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
};
