import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { todayISO } from '../lib/date';
import type { Entry } from '../lib/models';
import { compressDataUrl, pickPhoto, type PhotoSource } from '../lib/wardrobe';
import type { ColorKey } from '../lib/wuxing';
import { Sheet } from './ui';

interface OotdSheetProps {
  open: boolean;
  colors: ColorKey[];
  wardrobeIds: string[];
  context: string;
  onClose: () => void;
  onSave: (entry: Entry) => void;
}

/** One-tap OOTD log: save today's combination as-is or attach a photo. */
export function OotdSheet({
  open,
  colors,
  wardrobeIds,
  context,
  onClose,
  onSave,
}: OotdSheetProps) {
  const { t } = useI18n();
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setPhoto(null);
      setError(null);
      setBusy(false);
    }
  }, [open]);

  const attach = async (source: PhotoSource) => {
    setBusy(true);
    setError(null);
    const result = await pickPhoto(source);
    if ('error' in result) {
      setError(
        result.error === 'denied'
          ? t.wardrobe.permissionDenied
          : result.error === 'failed'
            ? t.wardrobe.captureFailed
            : null,
      );
      setBusy(false);
      return;
    }
    try {
      setPhoto(await compressDataUrl(result.dataUrl, 420));
    } catch {
      setPhoto(result.dataUrl);
    } finally {
      setBusy(false);
    }
  };

  const save = (withPhoto: boolean) => {
    onSave({
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      date: todayISO(),
      colors,
      mood: 3,
      note: '',
      createdAt: Date.now(),
      photo: withPhoto && photo ? photo : undefined,
      wardrobeIds: wardrobeIds.length ? wardrobeIds : undefined,
      context: context || undefined,
    });
    onClose();
  };

  return (
    <Sheet
      open={open}
      title={t.ootd.recordTitle}
      closeLabel={t.common.close}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => save(true)}
            disabled={busy || !photo}
          >
            {t.common.save}
          </button>
        </>
      }
    >
      <p className="muted small">{t.ootd.contextHint}</p>

      <div className="photo-picker ootd-picker">
        <div className="photo-preview">
          {photo ? (
            <img src={photo} alt={t.ootd.photoAlt} />
          ) : (
            <span className="muted small">{t.ootd.selfie}</span>
          )}
          {busy ? <span className="photo-busy">{t.wardrobe.analyzing}</span> : null}
        </div>
        <div className="photo-actions">
          <button type="button" className="ghost-btn compact" onClick={() => void attach('camera')}>
            📷 {t.ootd.takePhoto}
          </button>
          <button type="button" className="ghost-btn compact" onClick={() => void attach('library')}>
            🖼 {t.ootd.choosePhoto}
          </button>
        </div>
      </div>
      {error ? <p className="form-error">{error}</p> : null}

      <button
        type="button"
        className="ghost-btn wide"
        onClick={() => save(false)}
        disabled={busy}
      >
        {t.ootd.fromWardrobe}
      </button>
    </Sheet>
  );
}
