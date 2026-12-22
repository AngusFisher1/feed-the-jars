import { useEffect, useRef, useState } from 'react';
import { CARD_H, CARD_W, drawShareCard, shareCardModel, shareCardPng } from '../art/shareCard';
import type { ShareCardModel } from '../art/shareCard';
import { shareUrl } from '../logic/share';
import type { SharedSplit } from '../logic/share';
import { useTheme } from '../themes/useTheme';
import { Dialog } from './Dialog';

/** The 1200 x 630 card drawn on a canvas, scaled to fit its container. */
export function ShareCardCanvas({ model, label }: { model: ShareCardModel; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) void drawShareCard(ctx, model, theme);
  }, [model, theme]);
  return (
    <canvas
      ref={ref}
      className="share-card-canvas"
      width={CARD_W}
      height={CARD_H}
      role="img"
      aria-label={label}
    />
  );
}

function describe(model: ShareCardModel): string {
  return `Share card: ${model.title}. Grade ${model.grade}. ${model.jars
    .map((j) => `${j.name} ${j.pct}%`)
    .join(', ')}.`;
}

interface ShareSheetProps {
  split: SharedSplit;
  onClose: () => void;
}

/** Share a split as a link or an image. Both carry percentages only. */
export function ShareSheet({ split, onClose }: ShareSheetProps) {
  const theme = useTheme();
  const [model] = useState(() => shareCardModel(split, theme));
  const [status, setStatus] = useState('');
  const url = shareUrl(new URL(import.meta.env.BASE_URL, window.location.origin).toString(), split);
  const canShareFiles =
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Link copied.');
    } catch {
      window.prompt('Copy this link (percentages only):', url);
    }
  }

  async function download() {
    const blob = await shareCardPng(model, theme);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'feed-the-jars-split.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setStatus('Image saved.');
  }

  async function shareImage() {
    const blob = await shareCardPng(model, theme);
    const file = new File([blob], 'feed-the-jars-split.png', { type: 'image/png' });
    try {
      await navigator.share({ files: [file], title: 'Our split this payday', url });
    } catch {
      // The person closed the share sheet; nothing to do.
    }
  }

  return (
    <Dialog title="Share my split" onClose={onClose} className="share-sheet">
      <ShareCardCanvas model={model} label={describe(model)} />
      <p className="note">
        Percentages only. Dollar amounts never leave this device, in the link or the image.
      </p>
      <div className="share-actions">
        <button type="button" className="btn btn-primary" onClick={copyLink}>
          Copy link
        </button>
        <button type="button" className="btn btn-ghost" onClick={download}>
          Download image
        </button>
        {canShareFiles && (
          <button type="button" className="btn btn-ghost" onClick={shareImage}>
            Share…
          </button>
        )}
      </div>
      <p className="share-status" role="status" aria-live="polite">
        {status}
      </p>
    </Dialog>
  );
}
