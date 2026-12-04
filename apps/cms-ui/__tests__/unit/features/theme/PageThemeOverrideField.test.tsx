import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PageThemeOverrideField } from '@/features/theme/components/PageThemeOverrideField';

describe('PageThemeOverrideField', () => {
  it('renders inherit mode by default and displays global preset name', () => {
    const onChange = vi.fn();
    render(
      <PageThemeOverrideField
        globalPresetName="Editorial Serif"
        onChange={onChange}
      />,
    );

    expect(screen.getByText('Theme & Page Styling')).toBeInTheDocument();
    expect(screen.getByText('Editorial Serif')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Inherit' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('switches between inherit, preset, and custom modes', () => {
    const onChange = vi.fn();
    render(<PageThemeOverrideField value={{ mode: 'inherit' }} onChange={onChange} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Preset' }));
    expect(onChange).toHaveBeenCalledWith({ mode: 'preset', presetId: 'dark-tech' });

    fireEvent.click(screen.getByRole('tab', { name: 'Custom' }));
    expect(onChange).toHaveBeenCalledWith({
      mode: 'custom',
      overrides: {
        colors: {
          primary: '#18181b',
          accent: '#2563eb',
          background: '#ffffff',
        },
      },
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Inherit' }));
    expect(onChange).toHaveBeenCalledWith({ mode: 'inherit' });
  });

  it('renders preset selector with custom templates and updates selection', () => {
    const onChange = vi.fn();
    render(
      <PageThemeOverrideField
        value={{ mode: 'preset', presetId: 'minimal' }}
        customTemplates={[
          {
            id: 'custom-1',
            name: 'Brand Theme',
            tokens: {
              colors: {
                primary: '#111111',
                accent: '#222222',
                background: '#ffffff',
                surface: '#f5f5f5',
                text: '#000000',
                muted: '#666666',
              },
              typography: {
                fontHeading: 'sans-serif',
                fontBody: 'sans-serif',
                baseFontSize: '16px',
              },
              layout: {
                borderRadius: '8px',
                containerWidth: '1200px',
              },
            },
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ]}
        onChange={onChange}
      />,
    );

    const select = screen.getByLabelText('Theme Template');
    expect(select).toHaveValue('minimal');
    expect(screen.getByText('Brand Theme (Custom)')).toBeInTheDocument();

    fireEvent.change(select, { target: { value: 'dark-tech' } });
    expect(onChange).toHaveBeenCalledWith({
      mode: 'preset',
      presetId: 'dark-tech',
    });
  });

  it('renders custom color pickers and updates color overrides', () => {
    const onChange = vi.fn();
    render(
      <PageThemeOverrideField
        value={{
          mode: 'custom',
          overrides: {
            colors: { primary: '#123456' },
          },
        }}
        onChange={onChange}
      />,
    );

    const primaryInput = screen.getByLabelText('Primary color');
    expect(primaryInput).toHaveValue('#123456');

    fireEvent.change(primaryInput, { target: { value: '#abcdef' } });
    expect(onChange).toHaveBeenCalledWith({
      mode: 'custom',
      overrides: {
        colors: { primary: '#abcdef' },
      },
    });
  });
});
