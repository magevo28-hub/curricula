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
  /** Output edge length in px for circle crop. */
  size?: number;
};

type Draft = {
  src: string;
  naturalW: number;
  naturalH: number;
  /** True when the draft has (or should keep) transparent pixels. */
  hasAlpha: boolean;
};

type CropMode = "circle" | "cutout";

const DEFAULT_SIZE = 400;
const VIEW = 280;
const CUTOUT_W = 320;
const CUTOUT_H = 400;
const MAX_DATA_URL = 600_000;

function isPngDataUrl(src: string | null | undefined): boolean {
  return !!src && /^data:image\/png/i.test(src);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(blob);
  });
}

function drawCheckerboard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cell = 12,
) {
  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      const odd = ((x / cell) + (y / cell)) % 2 === 1;
      ctx.fillStyle = odd ? "#d4d4d8" : "#f4f4f5";
      ctx.fillRect(x, y, cell, cell);
    }
  }
}

export function PhotoEditor({ value, onChange, size = DEFAULT_SIZE }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [cropMode, setCropMode] = useState<CropMode>(
    isPngDataUrl(value) ? "cutout" : "circle",
  );
  const [scale, setScale] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [dragging, setDragging] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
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
  }, [scale, offsetX, offsetY, brightness, contrast, saturation, cropMode]);

  function paint() {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const view = VIEW;
    canvas.width = view;
    canvas.height = view;
    ctx.clearRect(0, 0, view, view);

    if (cropMode === "cutout" || draft?.hasAlpha) {
      drawCheckerboard(ctx, view, view);
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, view, view);
    }

    const base = Math.max(view / img.naturalWidth, view / img.naturalHeight);
    const drawScale = base * scale;
    const dw = img.naturalWidth * drawScale;
    const dh = img.naturalHeight * drawScale;
    const dx = (view - dw) / 2 + offsetX;
    const dy = (view - dh) / 2 + offsetY;

    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = "none";

    if (cropMode === "circle") {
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
    } else {
      const insetX = 36;
      const insetY = 18;
      const rw = view - insetX * 2;
      const rh = view - insetY * 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, view, view);
      ctx.rect(insetX, insetY, rw, rh);
      ctx.fillStyle = "rgba(15, 23, 42, 0.4)";
      ctx.fill("evenodd");
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      ctx.strokeRect(insetX, insetY, rw, rh);
    }
  }

  function resetAdjustments() {
    setScale(1);
    setOffsetX(0);
    setOffsetY(0);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
  }

  function openAsDraft(src: string, hasAlpha: boolean) {
    const img = new Image();
    img.onload = () => {
      setDraft({
        src,
        naturalW: img.naturalWidth,
        naturalH: img.naturalHeight,
        hasAlpha,
      });
      resetAdjustments();
      if (hasAlpha) setCropMode("cutout");
    };
    img.src = src;
  }

  function loadFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result ?? "");
      openAsDraft(src, /image\/png/i.test(file.type));
      setCropMode("circle");
      setStatus(null);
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

  function encodeOutput(
    canvas: HTMLCanvasElement,
    asPng: boolean,
  ): string | null {
    if (asPng) {
      let dataUrl = canvas.toDataURL("image/png");
      if (dataUrl.length <= MAX_DATA_URL) return dataUrl;
      // Downscale until it fits the storage budget.
      let w = canvas.width;
      let h = canvas.height;
      while (dataUrl.length > MAX_DATA_URL && w > 160) {
        w = Math.round(w * 0.85);
        h = Math.round(h * 0.85);
        const smaller = document.createElement("canvas");
        smaller.width = w;
        smaller.height = h;
        const sctx = smaller.getContext("2d");
        if (!sctx) return null;
        sctx.drawImage(canvas, 0, 0, w, h);
        dataUrl = smaller.toDataURL("image/png");
      }
      return dataUrl.length > MAX_DATA_URL ? null : dataUrl;
    }

    let quality = 0.88;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > MAX_DATA_URL && quality > 0.5) {
      quality -= 0.08;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    return dataUrl;
  }

  function applyCrop() {
    const img = imageRef.current;
    if (!img || !draft) return;

    const asPng = cropMode === "cutout" || draft.hasAlpha;
    const out = document.createElement("canvas");
    const ctx = out.getContext("2d");
    if (!ctx) return;

    const view = VIEW;
    const base = Math.max(view / img.naturalWidth, view / img.naturalHeight);
    const drawScale = base * scale;
    const dw = img.naturalWidth * drawScale;
    const dh = img.naturalHeight * drawScale;
    const dx = (view - dw) / 2 + offsetX;
    const dy = (view - dh) / 2 + offsetY;

    if (cropMode === "cutout") {
      const insetX = 36;
      const insetY = 18;
      const srcX = insetX;
      const srcY = insetY;
      const srcW = view - insetX * 2;
      const srcH = view - insetY * 2;
      out.width = CUTOUT_W;
      out.height = CUTOUT_H;
      const ratioX = CUTOUT_W / srcW;
      const ratioY = CUTOUT_H / srcH;
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.drawImage(
        img,
        (dx - srcX) * ratioX,
        (dy - srcY) * ratioY,
        dw * ratioX,
        dh * ratioY,
      );
      ctx.filter = "none";
    } else {
      out.width = size;
      out.height = size;
      const ratio = size / view;
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.drawImage(img, dx * ratio, dy * ratio, dw * ratio, dh * ratio);
      ctx.filter = "none";
    }

    const dataUrl = encodeOutput(out, asPng);
    if (!dataUrl) {
      setStatus("La imagen recortada es demasiado grande; reduce el zoom.");
      return;
    }
    onChange(dataUrl);
    setDraft(null);
    setStatus(
      asPng
        ? "Recorte PNG transparente guardado."
        : null,
    );
  }

  async function ensureDraftSource(): Promise<string | null> {
    if (draft?.src) return draft.src;
    if (value) {
      openAsDraft(value, isPngDataUrl(value));
      return value;
    }
    return null;
  }

  async function removeBackground() {
    const source = await ensureDraftSource();
    if (!source) {
      setStatus("Sube una foto primero.");
      return;
    }

    setRemoving(true);
    setStatus("Quitando fondo… la primera vez descarga el modelo.");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(source, {
        model: "isnet_quint8",
        output: {
          format: "image/png",
          quality: 0.85,
        },
      });
      const dataUrl = await blobToDataUrl(blob);
      openAsDraft(dataUrl, true);
      setCropMode("cutout");
      setStatus("Fondo eliminado. Ajusta el encuadre y aplica el recorte.");
    } catch (err) {
      console.error(err);
      setStatus(
        err instanceof Error
          ? `No se pudo quitar el fondo: ${err.message}`
          : "No se pudo quitar el fondo.",
      );
    } finally {
      setRemoving(false);
    }
  }

  function clearPhoto() {
    onChange(null);
    setDraft(null);
    setCropMode("circle");
    setStatus(null);
  }

  const savedIsCutout = isPngDataUrl(value);

  return (
    <div className="photo-editor">
      <div
        className={`photo-editor-preview${
          cropMode === "cutout" || draft?.hasAlpha || savedIsCutout
            ? " is-cutout"
            : ""
        }`}
      >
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
          <img
            src={value}
            alt="Foto de perfil"
            className={`photo-saved${savedIsCutout ? " cutout" : ""}`}
          />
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
            disabled={removing}
          >
            {value || draft ? "Cambiar foto" : "Subir foto"}
          </button>
          {value || draft ? (
            <button
              type="button"
              className="btn ghost"
              onClick={() => void removeBackground()}
              disabled={removing}
            >
              {removing ? "Quitando fondo…" : "Quitar fondo"}
            </button>
          ) : null}
          {draft ? (
            <button
              type="button"
              className="btn primary"
              onClick={applyCrop}
              disabled={removing}
            >
              Aplicar recorte
            </button>
          ) : null}
          {value || draft ? (
            <button
              type="button"
              className="btn text"
              onClick={clearPhoto}
              disabled={removing}
            >
              Quitar
            </button>
          ) : null}
        </div>

        {draft ? (
          <div className="photo-sliders">
            <div className="crop-mode-toggle" role="group" aria-label="Forma del recorte">
              <button
                type="button"
                className={`btn ghost${cropMode === "circle" ? " is-active" : ""}`}
                onClick={() => setCropMode("circle")}
                disabled={removing}
              >
                Circular
              </button>
              <button
                type="button"
                className={`btn ghost${cropMode === "cutout" ? " is-active" : ""}`}
                onClick={() => setCropMode("cutout")}
                disabled={removing}
              >
                Recorte / cutout
              </button>
            </div>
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
              Arrastra la imagen para encuadrar.{" "}
              {cropMode === "circle"
                ? "La guía circular muestra el recorte final."
                : "La guía rectangular guarda un PNG (ideal tras quitar el fondo)."}
            </p>
          </div>
        ) : null}

        {status ? <p className="photo-status">{status}</p> : null}
      </div>
    </div>
  );
}
