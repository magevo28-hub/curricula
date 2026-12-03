"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

type Props = {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  /** Output edge length in px (square crop). */
  size?: number;
};

type Draft = {
  src: string;
  naturalW: number;
  naturalH: number;
};

const DEFAULT_SIZE = 400;

export function PhotoEditor({ value, onChange, size = DEFAULT_SIZE }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [scale, setScale] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!draft) {
      imageRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      paint();
    };
    img.src = draft.src;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- paint reads latest state via refs/closure on each change
  }, [draft]);

  useEffect(() => {
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, offsetX, offsetY, brightness, contrast, saturation]);

  function paint() {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const view = 280;
    canvas.width = view;
    canvas.height = view;
    ctx.clearRect(0, 0, view, view);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, view, view);

    const base = Math.max(view / img.naturalWidth, view / img.naturalHeight);
    const drawScale = base * scale;
    const dw = img.naturalWidth * drawScale;
    const dh = img.naturalHeight * drawScale;
    const dx = (view - dw) / 2 + offsetX;
    const dy = (view - dh) / 2 + offsetY;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = "none";

    // Circular crop guide
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, view, view);
    ctx.arc(view / 2, view / 2, view / 2 - 2, 0, Math.PI * 2, true);
    ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
    ctx.fill("evenodd");
    ctx.restore();

    ctx.beginPath();
    ctx.arc(view / 2, view / 2, view / 2 - 2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function loadFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result ?? "");
      const img = new Image();
      img.onload = () => {
        setDraft({
          src,
          naturalW: img.naturalWidth,
          naturalH: img.naturalHeight,
        });
        setScale(1);
        setOffsetX(0);
        setOffsetY(0);
        setBrightness(100);
        setContrast(100);
        setSaturation(100);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) loadFile(file);
    event.target.value = "";
  }

  function onPointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!draft) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    dragOrigin.current = {
      x: event.clientX,
      y: event.clientY,
      ox: offsetX,
      oy: offsetY,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!dragging) return;
    const dx = event.clientX - dragOrigin.current.x;
    const dy = event.clientY - dragOrigin.current.y;
    setOffsetX(dragOrigin.current.ox + dx);
    setOffsetY(dragOrigin.current.oy + dy);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!dragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
  }

  function applyCrop() {
    const img = imageRef.current;
    if (!img || !draft) return;

    const out = document.createElement("canvas");
    out.width = size;
    out.height = size;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    const view = 280;
    const base = Math.max(view / img.naturalWidth, view / img.naturalHeight);
    const drawScale = base * scale;
    const dw = img.naturalWidth * drawScale;
    const dh = img.naturalHeight * drawScale;
    const dx = (view - dw) / 2 + offsetX;
    const dy = (view - dh) / 2 + offsetY;
    const ratio = size / view;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    ctx.drawImage(img, dx * ratio, dy * ratio, dw * ratio, dh * ratio);
    ctx.filter = "none";

    let quality = 0.88;
    let dataUrl = out.toDataURL("image/jpeg", quality);
    while (dataUrl.length > 600_000 && quality > 0.5) {
      quality -= 0.08;
      dataUrl = out.toDataURL("image/jpeg", quality);
    }
    onChange(dataUrl);
    setDraft(null);
  }

  function clearPhoto() {
    onChange(null);
    setDraft(null);
  }

  return (
    <div className="photo-editor">
      <div className="photo-editor-preview">
        {draft ? (
          <canvas
            ref={canvasRef}
            className="photo-canvas"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
        ) : value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Foto de perfil" className="photo-saved" />
        ) : (
          <div className="photo-empty">Sin foto</div>
        )}
      </div>

      <div className="photo-editor-controls">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={onFileChange}
        />
        <div className="photo-actions">
          <button
            type="button"
            className="btn ghost"
            onClick={() => fileRef.current?.click()}
          >
            {value || draft ? "Cambiar foto" : "Subir foto"}
          </button>
          {draft ? (
            <button type="button" className="btn primary" onClick={applyCrop}>
              Aplicar recorte
            </button>
          ) : null}
          {value || draft ? (
            <button type="button" className="btn text" onClick={clearPhoto}>
              Quitar
            </button>
          ) : null}
        </div>

        {draft ? (
          <div className="photo-sliders">
            <label className="slider-field">
              <span>Zoom ({scale.toFixed(2)}×)</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
              />
            </label>
            <label className="slider-field">
              <span>Brillo ({brightness}%)</span>
              <input
                type="range"
                min={50}
                max={150}
                step={1}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
              />
            </label>
            <label className="slider-field">
              <span>Contraste ({contrast}%)</span>
              <input
                type="range"
                min={50}
                max={150}
                step={1}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
              />
            </label>
            <label className="slider-field">
              <span>Saturación ({saturation}%)</span>
              <input
                type="range"
                min={0}
                max={200}
                step={1}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
              />
            </label>
            <p className="section-hint" style={{ marginBottom: 0 }}>
              Arrastra la imagen para encuadrar. La guía circular muestra el
              recorte final.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
