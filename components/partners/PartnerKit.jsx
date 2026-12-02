'use client';

import { useEffect, useRef, useState } from 'react';
import { KIT_FILES, LANGUAGES, MESSAGES, POSTERS, fillTemplate } from '../../lib/partnerKit.js';

/**
 * Marketing kit: a status image drawn with the partner's own code, ready-made messages
 * in English and Hindi, and any videos/images listed in lib/partnerKit.js.
 */

const W = 1080;
const H = 1920;
const ORANGE = '#e2511e';
const NAVY = '#14213d';

const loadImage = (src) => new Promise((resolve) => {
  const img = new window.Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

async function drawPoster(canvas, poster, { code, link }) {
  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;

  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, 0, W, H);
  // Soft circles for depth.
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath(); ctx.arc(W - 80, 260, 300, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(120, H - 380, 260, 0, Math.PI * 2); ctx.fill();

  const logo = await loadImage('/brand/storeflick-logo.png');
  if (logo) {
    const lw = 420;
    const lh = (logo.height / logo.width) * lw;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect((W - lw - 80) / 2, 120, lw + 80, lh + 50, 36);
    ctx.fill();
    ctx.drawImage(logo, (W - lw) / 2, 145, lw, lh);
  }

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '800 112px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  poster.headline.forEach((line, i) => ctx.fillText(line, W / 2, 520 + i * 128, W - 120));

  ctx.font = '600 56px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const top = 520 + poster.headline.length * 128 + 70;
  poster.points.forEach((point, i) => ctx.fillText(`✓  ${point}`, W / 2, top + i * 90, W - 140));

  // Code card.
  const cardY = H - 640;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.roundRect(110, cardY, W - 220, 400, 48); ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = '600 50px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Use my partner code', W / 2, cardY + 100);
  ctx.fillStyle = ORANGE;
  ctx.font = '900 140px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(code, W / 2, cardY + 250, W - 300);
  ctx.fillStyle = NAVY;
  ctx.font = '500 40px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(link.replace(/^https?:\/\//, ''), W / 2, cardY + 335, W - 300);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 52px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Create. Manage. Grow instantly.', W / 2, H - 120);
}

function Poster({ poster, code, link }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    drawPoster(canvasRef.current, poster, { code, link }).then(() => live && setReady(true));
    return () => { live = false; };
  }, [poster, code, link]);

  const blob = () => new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'));
  const filename = `storeflick-${poster.id}-${code}.png`;

  const download = async () => {
    const url = URL.createObjectURL(await blob());
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const share = async () => {
    const file = new window.File([await blob()], filename, { type: 'image/png' });
    if (window.navigator.canShare?.({ files: [file] })) {
      await window.navigator.share({ files: [file] }).catch(() => undefined);
    } else {
      await download();
    }
  };

  return (
    <div className="card p-4">
      <p className="mb-3 font-medium text-ink-900">{poster.title}</p>
      <canvas ref={canvasRef} className="aspect-[9/16] w-full rounded-lg bg-canvas" aria-label={`${poster.title} status image with your code`} />
      <div className="mt-3 flex gap-2">
        <button type="button" disabled={!ready} onClick={share} className="btn-primary flex-1 px-3 py-2 text-sm">Share</button>
        <button type="button" disabled={!ready} onClick={download} className="btn-secondary flex-1 px-3 py-2 text-sm">Download</button>
      </div>
    </div>
  );
}

function Message({ message, lang, code, link }) {
  const [copied, setCopied] = useState(false);
  const text = fillTemplate(message[lang] ?? message.en, { code, link });

  const copy = async () => {
    try {
      await window.navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the text is on screen to copy by hand.
    }
  };

  return (
    <div className="card p-5">
      <p className="font-medium text-ink-900">{message.title}</p>
      <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-canvas p-4 font-sans text-sm text-ink-700">{text}</pre>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className="btn-secondary px-3 py-1.5 text-sm">{copied ? 'Copied ✓' : 'Copy'}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="btn-secondary px-3 py-1.5 text-sm">
          Send on WhatsApp
        </a>
      </div>
    </div>
  );
}

export function PartnerKit({ code }) {
  const [lang, setLang] = useState('en');
  const link = `${window.location.origin}/?ref=${code}`;

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-bold text-ink-900">Status images</h2>
        <p className="mt-1 text-sm text-ink-500">Your code is already on them. Share straight to WhatsApp or Instagram status.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POSTERS.map((p) => <Poster key={p.id} poster={p} code={code} link={link} />)}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Ready messages</h2>
            <p className="mt-1 text-sm text-ink-500">Copy, or send straight on WhatsApp.</p>
          </div>
          <div className="flex gap-1 rounded-lg bg-canvas p-1 text-sm">
            {LANGUAGES.map(([key, label]) => (
              <button key={key} type="button" onClick={() => setLang(key)}
                className={`rounded-md px-3 py-1.5 ${lang === key ? 'bg-surface font-medium text-ink-900 shadow-sm' : 'text-ink-500'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {MESSAGES.map((m) => <Message key={m.id} message={m} lang={lang} code={code} link={link} />)}
        </div>
      </section>

      {KIT_FILES.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-ink-900">Videos and images</h2>
          <p className="mt-1 text-sm text-ink-500">Download and post. Add your code in the caption (the messages above already have it).</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {KIT_FILES.map((f) => (
              <div key={f.file} className="card p-4">
                {f.kind === 'video'
                  ? <video src={f.file} controls preload="metadata" className="aspect-[9/16] w-full rounded-lg bg-black" />
                  : <img src={f.file} alt={f.title} className="w-full rounded-lg" />}
                <p className="mt-3 font-medium text-ink-900">{f.title}</p>
                <a href={f.file} download className="btn-secondary mt-3 w-full px-3 py-2 text-sm">Download</a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
