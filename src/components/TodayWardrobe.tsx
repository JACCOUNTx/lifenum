import { useI18n } from '../i18n';
import type { ComboResult, OutfitPlan } from '../lib/outfitPlan';
import type { WardrobeItem } from '../lib/wardrobe';
import { ELEMENT_SOFT, ELEMENT_TEXT_COLORS, type Element } from '../lib/wuxing';

interface TodayWardrobeProps {
  items: WardrobeItem[];
  combo: ComboResult | null;
  plan: OutfitPlan;
  element: Element;
  onAddItem: (element: Element) => void;
  onOpenWardrobe: () => void;
  onRecord: () => void;
}

export function TodayWardrobe({
  items,
  combo,
  plan,
  element,
  onAddItem,
  onOpenWardrobe,
  onRecord,
}: TodayWardrobeProps) {
  const { t, format } = useI18n();
  const picks = combo?.picks ?? [];
  const missing = combo?.missing ?? [];
  const addLabel = format(t.todayWardrobe.addThis, { element: t.elements[element].name });

  return (
    <section className="card wardrobe-today">
      <div className="card-head">
        <h2>{t.todayWardrobe.title}</h2>
        <span className="muted small">{t.todayWardrobe.hint}</span>
      </div>

      {items.length === 0 ? (
        <div className="wardrobe-today-empty">
          <p>{t.todayWardrobe.empty}</p>
          <p className="muted small">{t.todayWardrobe.emptyHint}</p>
          <button type="button" className="ghost-btn compact" onClick={onOpenWardrobe}>
            + {t.wardrobe.add}
          </button>
        </div>
      ) : (
        <>
          <div className="look-grid">
            {picks.map((pick) => (
              <article className="look-item" key={pick.role}>
                <div className="look-photo">
                  {pick.item.photo ? (
                    <img src={pick.item.photo} alt={t.wardrobe.photoAlt} loading="lazy" />
                  ) : (
                    <span
                      className="wardrobe-swatch"
                      style={{ background: pick.item.colorHex }}
                      aria-label={t.wardrobe.noPhoto}
                    />
                  )}
                  <span
                    className="look-element"
                    style={{
                      background: ELEMENT_SOFT[pick.item.element],
                      color: ELEMENT_TEXT_COLORS[pick.item.element],
                    }}
                  >
                    {t.elements[pick.item.element].name}
                  </span>
                </div>
                <span className="look-role">{t.wardrobe.categories[pick.item.category]}</span>
                <span className="look-color">{t.colors[pick.item.colorKey]}</span>
              </article>
            ))}
            {missing.map((role) => (
              <button
                type="button"
                key={role}
                className="look-item look-missing"
                onClick={() => onAddItem(element)}
              >
                <span className="look-plus" aria-hidden="true">
                  ＋
                </span>
                <span className="look-role">{t.wardrobe.categories[role]}</span>
              </button>
            ))}
          </div>

          {picks.length === 0 ? (
            <div className="wardrobe-today-empty">
              <p>{t.todayWardrobe.empty}</p>
              <p className="muted small">{t.todayWardrobe.emptyHint}</p>
              <button type="button" className="primary-btn compact" onClick={() => onAddItem(element)}>
                + {addLabel}
              </button>
            </div>
          ) : (
            <>
              <p className="look-status">
                {missing.length
                  ? format(t.todayWardrobe.missing, {
                      roles: missing.map((role) => t.wardrobe.categories[role]).join(' · '),
                    })
                  : t.todayWardrobe.complete}
              </p>
              {missing.length ? <p className="muted small">{t.todayWardrobe.limited}</p> : null}
              <div className="action-row">
                <button type="button" className="primary-btn" onClick={onRecord}>
                  {t.todayWardrobe.wearThis}
                </button>
                <button type="button" className="ghost-btn" onClick={onOpenWardrobe}>
                  {t.wardrobe.title}
                </button>
              </div>
              <p className="muted small">
                {plan.umbrella ? t.weather.umbrella : t.weather.noUmbrella}
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
}
