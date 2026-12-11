import { usePageBuilderStore, useShallow } from '../stores/pageBuilderStore';
import { type PageBuilderSettingProps } from '@/features/collections/types/collections.types';
import { DEFAULT_HERO_STATE } from '@/features/collections/constants/page-builder-settings.constants';

export default function HeroSectionSettings({
  targetComponentId,
}: PageBuilderSettingProps) {
  const s = usePageBuilderStore(
    useShallow((state) => state.hero[targetComponentId] ?? DEFAULT_HERO_STATE),
  );
  const set = usePageBuilderStore((state) => state.setHero);
  const u = (patch: Partial<typeof s>) => set(targetComponentId, patch);

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '0.875rem',
    outline: 'none',
    backgroundColor: '#ffffff',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#4a5568',
    marginBottom: '4px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  };

  const sectionStyle = {
    marginBottom: '16px',
  };

  return (
    <div
      style={{
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={sectionStyle}>
        <label htmlFor={`${targetComponentId}-title`} style={labelStyle}>
          Title
        </label>
        <input
          id={`${targetComponentId}-title`}
          style={inputStyle}
          value={s.title}
          onChange={(e) => u({ title: e.target.value })}
          placeholder="Hero title"
        />
      </div>

      <div style={sectionStyle}>
        <label htmlFor={`${targetComponentId}-subtitle`} style={labelStyle}>
          Subtitle
        </label>
        <textarea
          id={`${targetComponentId}-subtitle`}
          style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
          value={s.subtitle}
          onChange={(e) => u({ subtitle: e.target.value })}
          placeholder="Hero subtitle"
        />
      </div>

      <div style={sectionStyle}>
        <label htmlFor={`${targetComponentId}-alignment`} style={labelStyle}>
          Alignment
        </label>
        <select
          id={`${targetComponentId}-alignment`}
          style={inputStyle}
          value={s.alignment}
          onChange={(e) =>
            u({ alignment: e.target.value as 'left' | 'center' | 'right' })
          }
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>

      <div
        style={{
          ...sectionStyle,
          borderTop: '1px solid #e2e8f0',
          paddingTop: '12px',
        }}
      >
        <label
          style={{
            ...labelStyle,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <input
            type="checkbox"
            checked={s.showButton}
            onChange={(e) => u({ showButton: e.target.checked })}
          />
          Show Button
        </label>
      </div>

      {s.showButton && (
        <>
          <div style={sectionStyle}>
            <label htmlFor={`${targetComponentId}-btn-text`} style={labelStyle}>
              Button Text
            </label>
            <input
              id={`${targetComponentId}-btn-text`}
              style={inputStyle}
              value={s.buttonText}
              onChange={(e) => u({ buttonText: e.target.value })}
              placeholder="Get Started"
            />
          </div>
          <div style={sectionStyle}>
            <label htmlFor={`${targetComponentId}-btn-url`} style={labelStyle}>
              Button URL
            </label>
            <input
              id={`${targetComponentId}-btn-url`}
              style={inputStyle}
              value={s.buttonUrl}
              onChange={(e) => u({ buttonUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>
        </>
      )}

      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
        <span style={labelStyle}>Colors</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
          }}
        >
          <div>
            <label
              htmlFor={`${targetComponentId}-bg-color`}
              style={{ ...labelStyle, fontSize: '0.75rem' }}
            >
              Background
            </label>
            <input
              id={`${targetComponentId}-bg-color`}
              type="color"
              style={{
                width: '100%',
                height: '32px',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              value={
                s.backgroundColor?.startsWith('#')
                  ? s.backgroundColor
                  : '#667eea'
              }
              onChange={(e) => u({ backgroundColor: e.target.value })}
            />
          </div>
          <div>
            <label
              htmlFor={`${targetComponentId}-title-color`}
              style={{ ...labelStyle, fontSize: '0.75rem' }}
            >
              Title
            </label>
            <input
              id={`${targetComponentId}-title-color`}
              type="color"
              style={{
                width: '100%',
                height: '32px',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              value={s.titleColor || '#000000'}
              onChange={(e) => u({ titleColor: e.target.value })}
            />
          </div>
          <div>
            <label
              htmlFor={`${targetComponentId}-subtitle-color`}
              style={{ ...labelStyle, fontSize: '0.75rem' }}
            >
              Subtitle
            </label>
            <input
              id={`${targetComponentId}-subtitle-color`}
              type="color"
              style={{
                width: '100%',
                height: '32px',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              value={s.subtitleColor || '#000000'}
              onChange={(e) => u({ subtitleColor: e.target.value })}
            />
          </div>
          <div>
            <label
              htmlFor={`${targetComponentId}-btn-color`}
              style={{ ...labelStyle, fontSize: '0.75rem' }}
            >
              Button
            </label>
            <input
              id={`${targetComponentId}-btn-color`}
              type="color"
              style={{
                width: '100%',
                height: '32px',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              value={s.buttonColor || '#000000'}
              onChange={(e) => u({ buttonColor: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
