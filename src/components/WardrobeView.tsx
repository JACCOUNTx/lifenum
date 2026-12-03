import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { wardrobeElementMix } from '../lib/outfitPlan';
import {
  analyzeDominantColor,
  compressDataUrl,
  pickPhoto,
  WARDROBE_CATEGORIES,
  wardrobeId,
  type DominantColor,
  type PhotoSource,
  type WardrobeCategory,
  type WardrobeItem,
} from '../lib/wardrobe';
import {
  COLORS_BY_ELEMENT,
  COLOR_BY_KEY,
  ELEMENT_COLORS,
  ELEMENT_SOFT,
  ELEMENT_TEXT_COLORS,
  ELEMENTS,
  type ColorKey,
  type Element,
} from '../lib/wuxing';
import { ColorDot, Sheet } from './ui';

interface WardrobeViewProps {
  items: WardrobeItem[];
  onChange: (items: WardrobeItem[]) => void;
  /** Pre-selects an element when the Today view asks for a missing colour. */
  seedElement: Element | null;
  onSeedConsumed: () => void;
}

interface Draft {
  photo: string | null;
  category: WardrobeCategory;
  colorKey: ColorKey;
  analyzing: boolean;
  error: string | null;
}

export function WardrobeView({ items, onChange, seedElement, onSeedConsumed }: WardrobeViewProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(seedElement));
  const seededRef = useRef(false);

  useEffect(() => {
    if (!seedElement || seededRef.current) return;
    seededRef.current = true;
    setDraft(emptyDraft(seedElement));
    setOpen(true);
    onSeedConsumed();
  }, [seedElement, onSeedConsumed]);

  const mix = useMemo(() => wardrobeElementMix(items), [items]);
  const maxMix = Math.max(1, ...Object.values(mix));

  const startAdd = () => {
    setDraft(emptyDraft(seedElement));
    setOpen(true);
  };

  const attachPhoto = async (source: PhotoSource) => {
    const result = await pickPhoto(source);
    if ('error' in result) {
      setDraft((current) => ({
        ...current,
        error:
          result.error === 'denied'
            ? t.wardrobe.permissionDenied
            : result.error === 'failed'
              ? t.wardrobe.captureFailed
              : null,
      }));
      return;
    }
    setDraft((current) => ({ ...current, photo: result.dataUrl, error: null, analyzing: true }));
    try {
      const dominant: DominantColor = await analyzeDominantColor(result.dataUrl);
      setDraft((current) =>
        current.photo === result.dataUrl
          ? {
              ...current,
              analyzing: false,
              colorKey: dominant.color.key,
            }
          : current,
      );
    } catch {
      setDraft((current) =>
        current.photo === result.dataUrl
          ? { ...current, analyzing: false, error: t.wardrobe.analyzeFailed }
          : current,
      );
    }
  };

  const chooseColor = (key: ColorKey) => {
    setDraft((current) => ({ ...current, colorKey: key }));
  };

  const submit = async () => {
    const color = COLOR_BY_KEY[draft.colorKey];
    let photo: string | undefined;
    if (draft.photo) {
      try {
        photo = await compressDataUrl(draft.photo);
      } catch {
        photo = draft.photo;
      }
    }
    const item: WardrobeItem = {
      id: wardrobeId(),
      category: draft.category,
      element: color.element,
      colorKey: color.key,
      colorHex: color.hex,
      photo,
      createdAt: Date.now(),
    };
    onChange([item, ...items]);
    setOpen(false);
  };

  const remove = (id: string) => {
    if (window.confirm(t.wardrobe.deleteConfirm)) {
      onChange(items.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="view wardrobe-view">
      <div className="view-head">
        <h1>{t.wardrobe.title}</h1>
        <button type="button" className="primary-btn compact" onClick={startAdd}>
          + {t.wardrobe.add}
        </button>
      </div>
      <p className="muted small">{t.wardrobe.hint}</p>

      {items.length ? (
        <section className="card wardrobe-mix">
          <span className="palette-label">{t.wardrobe.mix}</span>
          <div className="dist-rows">
            {ELEMENTS.map((element) => (
              <div className="dist-row" key={element}>
                <span className="dist-name" style={{ color: ELEMENT_TEXT_COLORS[element] }}>
                  {t.elements[element].name}
                </span>
                <span className="dist-bar">
                  <i
                    style={{
                      width: `${(mix[element] / maxMix) * 100}%`,
                      background: ELEMENT_COLORS[element],
                    }}
                  />
                </span>
                <span className="dist-count">{mix[element]}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {items.length === 0 ? (
        <div className="empty">
          <span className="empty-mark">✦</span>
          <h3>{t.wardrobe.empty}</h3>
          <p>{t.wardrobe.emptyHint}</p>
        </div>
      ) : (
        <ul className="wardrobe-grid">
          {items.map((item) => (
            <li key={item.id} className="wardrobe-item">
              <div className="wardrobe-photo">
                {item.photo ? (
                  <img src={item.photo} alt={t.wardrobe.photoAlt} loading="lazy" />
                ) : (
                  <span
                    className="wardrobe-swatch"
                    style={{ background: item.colorHex }}
                    aria-label={t.wardrobe.noPhoto}
                  />
                )}
                <span
                  className="wardrobe-element"
                  style={{
                    background: ELEMENT_SOFT[item.element],
                    color: ELEMENT_TEXT_COLORS[item.element],
                  }}
                >
                  {t.elements[item.element].name}
                </span>
              </div>
              <div className="wardrobe-meta">
                <span className="wardrobe-category">{t.wardrobe.categories[item.category]}</span>
                <span className="wardrobe-color">{t.colors[item.colorKey]}</span>
              </div>
              <button
                type="button"
                className="entry-delete"
                onClick={() => remove(item.id)}
              >
                {t.common.delete}
              </button>
            </li>
          ))}
        </ul>
      )}

      <Sheet
        open={open}
        title={t.wardrobe.addTitle}
        closeLabel={t.common.close}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button type="button" className="ghost-btn" onClick={() => setOpen(false)}>
              {t.common.cancel}
            </button>
            <button type="button" className="primary-btn" onClick={() => void submit()}>
              {t.wardrobe.save}
            </button>
          </>
        }
      >
        <p className="section-label">{t.wardrobe.stepPhoto}</p>
        <div className="photo-picker">
          <div className="photo-preview">
            {draft.photo ? (
              <img src={draft.photo} alt={t.wardrobe.preview} />
            ) : (
              <span className="muted small">{t.wardrobe.noPhoto}</span>
            )}
            {draft.analyzing ? <span className="photo-busy">{t.wardrobe.analyzing}</span> : null}
          </div>
          <div className="photo-actions">
            <button type="button" className="ghost-btn compact" onClick={() => void attachPhoto('camera')}>
              📷 {t.wardrobe.fromCamera}
            </button>
            <button type="button" className="ghost-btn compact" onClick={() => void attachPhoto('library')}>
              🖼 {t.wardrobe.fromLibrary}
            </button>
            {draft.photo ? (
              <button
                type="button"
                className="link-btn"
                onClick={() => void attachPhoto('library')}
              >
                {t.wardrobe.autoColor}
              </button>
            ) : null}
          </div>
        </div>
        {draft.error ? <p className="form-error">{draft.error}</p> : null}

        <p className="section-label">{t.wardrobe.stepDetails}</p>
        <div className="field">
          <span>{t.wardrobe.category}</span>
          <div className="chip-select">
            {WARDROBE_CATEGORIES.map((category) => {
              const active = draft.category === category;
              return (
                <button
                  type="button"
                  key={category}
                  className={`select-chip${active ? ' is-active' : ''}`}
                  onClick={() => setDraft((current) => ({ ...current, category }))}
                  aria-pressed={active}
                >
                  {t.wardrobe.categories[category]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field">
          <span>
            {t.wardrobe.color} <em className="muted">· {t.wardrobe.colorHint}</em>
          </span>
          <div className="color-groups">
            {ELEMENTS.map((element) => (
              <div className="color-group" key={element}>
                <span className="group-label" style={{ color: ELEMENT_TEXT_COLORS[element] }}>
                  {t.wardrobe.element} · {t.elements[element].name}
                </span>
                <div className="color-options">
                  {COLORS_BY_ELEMENT[element].map((color) => {
                    const active = draft.colorKey === color.key;
                    return (
                      <button
                        type="button"
                        key={color.key}
                        className={`color-option${active ? ' is-active' : ''}`}
                        onClick={() => chooseColor(color.key)}
                        aria-pressed={active}
                        style={active ? { borderColor: color.hex } : undefined}
                      >
                        <ColorDot color={color} size={18} />
                        <span>{t.colors[color.key]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Sheet>
    </div>
  );
}

function emptyDraft(seed: Element | null): Draft {
  const color = seed ? COLORS_BY_ELEMENT[seed][0] : COLORS_BY_ELEMENT.earth[0];
  return {
    photo: null,
    category: 'top',
    colorKey: color.key,
    analyzing: false,
    error: null,
  };
}
