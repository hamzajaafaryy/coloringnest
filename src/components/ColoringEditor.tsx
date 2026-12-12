"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { canvasPngBlob, downloadBlob } from "@/lib/coloring/download";
import { trackAnalyticsEvent } from "@/lib/analytics";
import {
  PaintBucket,
  Brush,
  Eraser,
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  Printer,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Save,
  Check,
  Sparkles,
} from "lucide-react";

interface ColoringEditorProps {
  slug: string;
  title: string;
  svgContent: string;
  imageUrl?: string | null;
}

const MAX_HISTORY_STATES = 16;

const PRESET_COLORS = [
  "#111827", "#FFFFFF", "#EF4444", "#F97316", "#EAB308", "#10B981",
  "#06B6D4", "#3B82F6", "#8B5CF6", "#EC4899", "#8D4925", "#6B7280",
];

type Tool = "fill" | "brush" | "eraser";

// Keep SVG preparation browser-independent: Client Components can also render on the server.
function prepareColoringSvg(svgContent: string) {
  return svgContent.trim();
}

function getSvgVersion(svg: string) {
  let hash = 2166136261;
  for (let i = 0; i < svg.length; i += 1) {
    hash ^= svg.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function getSvgAspectRatio(svgContent: string) {
  const viewBox = svgContent.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
  if (viewBox) {
    const values = viewBox[1].trim().split(/[\s,]+/).map(Number);
    if (values.length === 4 && values[2] > 0 && values[3] > 0) {
      return values[2] / values[3];
    }
  }

  const width = svgContent.match(/\bwidth\s*=\s*["']([\d.]+)/i);
  const height = svgContent.match(/\bheight\s*=\s*["']([\d.]+)/i);
  if (width && height && Number(width[1]) > 0 && Number(height[1]) > 0) {
    return Number(width[1]) / Number(height[1]);
  }

  return 4 / 3;
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const value = clean.length === 3
    ? clean.split("").map((char) => char + char).join("")
    : clean;
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

function isLinePixel(data: Uint8ClampedArray, index: number) {
  const r = data[index];
  const g = data[index + 1];
  const b = data[index + 2];
  const luminance = (r * 299 + g * 587 + b * 114) / 1000;
  const grayscale = Math.max(r, g, b) - Math.min(r, g, b);
  return luminance < 245 && grayscale < 28;
}

function floodFillCanvas(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
  color: string
) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;

  const x = Math.floor(((clientX - rect.left) / rect.width) * canvas.width);
  const y = Math.floor(((clientY - rect.top) / rect.height) * canvas.height);
  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return false;

  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  const seedIndex = (y * canvas.width + x) * 4;

  if (isLinePixel(data, seedIndex)) return false;

  const target = {
    r: data[seedIndex],
    g: data[seedIndex + 1],
    b: data[seedIndex + 2],
    a: data[seedIndex + 3],
  };
  const fill = hexToRgb(color);

  const tolerance = 22;
  const matchesTarget = (index: number) => {
    if (data[index + 3] < 20) return false;
    if (isLinePixel(data, index)) return false;

    return (
      Math.abs(data[index] - target.r) <= tolerance &&
      Math.abs(data[index + 1] - target.g) <= tolerance &&
      Math.abs(data[index + 2] - target.b) <= tolerance
    );
  };

  const seedIsHugeWhiteBackground =
    target.r > 245 && target.g > 245 && target.b > 245;

  const stack = [[x, y]];
  const visited = new Uint8Array(canvas.width * canvas.height);
  visited[y * canvas.width + x] = 1;
  let changed = 0;

  while (stack.length) {
    const point = stack.pop();
    if (!point) break;
    const [px, py] = point;
    const index = (py * canvas.width + px) * 4;

    if (!matchesTarget(index)) continue;

    data[index] = fill.r;
    data[index + 1] = fill.g;
    data[index + 2] = fill.b;
    data[index + 3] = 255;
    changed += 1;

    if (px > 0) {
      const i = py * canvas.width + px - 1;
      if (!visited[i]) { visited[i] = 1; stack.push([px - 1, py]); }
    }
    if (px < canvas.width - 1) {
      const i = py * canvas.width + px + 1;
      if (!visited[i]) { visited[i] = 1; stack.push([px + 1, py]); }
    }
    if (py > 0) {
      const i = (py - 1) * canvas.width + px;
      if (!visited[i]) { visited[i] = 1; stack.push([px, py - 1]); }
    }
    if (py < canvas.height - 1) {
      const i = (py + 1) * canvas.width + px;
      if (!visited[i]) { visited[i] = 1; stack.push([px, py + 1]); }
    }
  }

  // Never allow a click on the page's huge outer white background to paint
  // the entire canvas accidentally.
  if (seedIsHugeWhiteBackground && changed > canvas.width * canvas.height * 0.55) {
    return false;
  }

  if (!changed) return false;
  ctx.putImageData(image, 0, 0);
  return true;
}

export default function ColoringEditor({ slug, title, svgContent, imageUrl }: ColoringEditorProps) {
  const [selectedColor, setSelectedColor] = useState("#EC4899");
  const [activeTool, setActiveTool] = useState<Tool>("fill");
  const [brushSize, setBrushSize] = useState(12);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [editorError, setEditorError] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rasterRatio, setRasterRatio] = useState<number | null>(null);
  const aspectRatio = useMemo(() => getSvgAspectRatio(svgContent), [svgContent]);
  const preparedSvgContent = useMemo(() => prepareColoringSvg(svgContent), [svgContent]);
  const svgVersion = useMemo(() => getSvgVersion(preparedSvgContent || imageUrl || ""), [preparedSvgContent, imageUrl]);
  const storageKey = useMemo(() => `craftcoloring_canvas_${slug}_${svgVersion}`, [slug, svgVersion]);

  const saveCanvasState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return "";
    return canvas.toDataURL("image/png");
  }, []);

  const restoreCanvasState = useCallback((dataUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas || !dataUrl) return Promise.resolve(false);

    return new Promise<boolean>((resolve) => {
      const image = new Image();
      image.onload = () => {
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(false);
          return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(true);
      };
      image.onerror = () => resolve(false);
      image.src = dataUrl;
    });
  }, []);

  const renderSvgToCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const blobUrl = preparedSvgContent ? URL.createObjectURL(new Blob([preparedSvgContent], { type: "image/svg+xml;charset=utf-8" })) : null;
    const source = blobUrl || imageUrl;
    if (!source) throw new Error("No artwork supplied.");
    try {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.decoding = "async";
      image.src = source;
      await image.decode();
      const ratio = image.naturalWidth / image.naturalHeight || aspectRatio;
      setRasterRatio(ratio);
      const width = Math.min(1600, Math.round(2000 * ratio));
      const height = Math.round(width / ratio);
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(image, 0, 0, width, height);
    } finally {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    }
  }, [aspectRatio, preparedSvgContent, imageUrl]);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        await renderSvgToCanvas();
        if (cancelled) return;

        let saved = "";
        try {
          saved = localStorage.getItem(storageKey) || "";
        } catch {}

        if (saved) await restoreCanvasState(saved);

        if (cancelled) return;
        const current = saveCanvasState();
        setHistory([current]);
        setHistoryIndex(0);
      } catch (error) {
        console.error("Could not prepare coloring artwork:", error);
        if (!cancelled) setEditorError("This image could not be opened for coloring. Please try another page.");
      }
    };

    init();
    return () => { cancelled = true; };
  }, [renderSvgToCanvas, restoreCanvasState, saveCanvasState, storageKey]);

  useEffect(() => {
    const current = history[historyIndex];
    if (!current) return;
    const persist = () => { try { localStorage.setItem(storageKey, current); } catch { /* Explicit Save remains available if storage is full. */ } };
    const timer = window.setTimeout(persist, 350);
    return () => { window.clearTimeout(timer); persist(); };
  }, [history, historyIndex, storageKey]);

  const pushHistory = useCallback(() => {
    const current = saveCanvasState();
    if (!current) return;
    setHistory((previous) => {
      const next = [...previous.slice(0, historyIndex + 1), current].slice(-MAX_HISTORY_STATES);
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [historyIndex, saveCanvasState]);

  const handleFill = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTool !== "fill") return;
    event.preventDefault();
    const changed = floodFillCanvas(canvasRef.current!, event.clientX, event.clientY, selectedColor);
    if (changed) pushHistory();
  };

  const getCanvasCoordinates = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDrawing = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTool === "fill") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    event.preventDefault();
    canvas.setPointerCapture?.(event.pointerId);
    const { x, y } = getCanvasCoordinates(event);
    setIsDrawing(true);

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = activeTool === "eraser" ? "#ffffff" : selectedColor;
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeTool === "fill") return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    event.preventDefault();
    const { x, y } = getCanvasCoordinates(event);
    ctx.globalCompositeOperation = activeTool === "eraser" ? "destination-out" : "source-over";
    ctx.strokeStyle = activeTool === "eraser" ? "#ffffff" : selectedColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const stopDrawing = (event?: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (event) {
      try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch {}
    }
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) ctx.globalCompositeOperation = "source-over";
    setIsDrawing(false);
    pushHistory();
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const nextIndex = historyIndex - 1;
    setHistoryIndex(nextIndex);
    void restoreCanvasState(history[nextIndex]);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIndex = historyIndex + 1;
    setHistoryIndex(nextIndex);
    restoreCanvasState(history[nextIndex]);
  };

  const handleReset = async () => {
    if (!window.confirm("Start this coloring page again? Unsaved changes will be lost.")) return;
    try { localStorage.removeItem(storageKey); } catch {}
    await renderSvgToCanvas();
    const current = saveCanvasState();
    setHistory([current]);
    setHistoryIndex(0);
  };

  const handleSaveLocal = () => {
    const current = saveCanvasState();
    if (!current) return;
    try {
      localStorage.setItem(storageKey, current);
      setSavedSuccess(true);
      window.setTimeout(() => setSavedSuccess(false), 2000);
    } catch {
      setEditorError("Could not save progress. Your browser storage may be disabled or full.");
    }
  };

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || downloading) return;
    setDownloading(true);
    try {
      downloadBlob(await canvasPngBlob(canvas), `${slug}-colored.png`);
      trackAnalyticsEvent("download", { file_type: "png", file_name: `${slug}-colored.png`, content_id: slug, content_name: title, method: "color_online_editor" });
    } catch {
      setEditorError("The colored picture could not be downloaded. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => window.print();
  const changeZoom = (amount: number) =>
    setZoomLevel((value) => Math.min(2, Math.max(0.5, value + amount)));

  return (
    <div className="cc-editor my-4 mx-auto flex min-w-0 max-w-5xl flex-col gap-6 rounded-3xl border-2 border-[#2b2140] bg-[#fff3d6] p-3 text-[#2b2140] shadow-[7px_7px_0_rgba(43,33,64,0.2)] sm:p-6">
      {editorError && <p role="alert" className="rounded-xl border-2 border-[#2b2140] bg-[#ffdae2] p-4 text-sm text-[#2b2140]">{editorError}</p>}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#2b2140] bg-white p-3 shadow-[4px_4px_0_rgba(43,33,64,0.14)]">
        <div className="flex min-w-0 items-center gap-1.5 rounded-xl border-2 border-[#2b2140]/20 bg-[#fffaf0] p-1.5">
          {(["fill", "brush", "eraser"] as Tool[]).map((tool) => {
            const Icon = tool === "fill" ? PaintBucket : tool === "brush" ? Brush : Eraser;
            return (
              <button key={tool} type="button" onClick={() => setActiveTool(tool)} aria-label={`Use ${tool} tool`} aria-pressed={activeTool === tool} className={`flex min-h-11 items-center gap-2 rounded-lg border-2 px-3 py-2 text-xs font-bold transition sm:text-sm ${activeTool === tool ? "border-[#2b2140] bg-[#8b5cf6] text-white shadow-[3px_3px_0_#2b2140]" : "border-transparent text-[#2b2140] hover:border-[#2b2140]/20 hover:bg-[#e8f4ff]"}`}>
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tool === "fill" ? "Fill Bucket" : tool === "brush" ? "Brush" : "Eraser"}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleUndo} disabled={historyIndex <= 0} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border-2 border-[#2b2140] bg-white text-[#2b2140] shadow-[2px_2px_0_#2b2140] hover:bg-[#e8f4ff] disabled:opacity-40" aria-label="Undo" title="Undo"><Undo2 className="w-4 h-4" /></button>
          <button type="button" onClick={handleRedo} disabled={historyIndex >= history.length - 1} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border-2 border-[#2b2140] bg-white text-[#2b2140] shadow-[2px_2px_0_#2b2140] hover:bg-[#e8f4ff] disabled:opacity-40" aria-label="Redo" title="Redo"><Redo2 className="w-4 h-4" /></button>
          <button type="button" onClick={() => changeZoom(-0.1)} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border-2 border-[#2b2140] bg-white text-[#2b2140] shadow-[2px_2px_0_#2b2140] hover:bg-[#e8f4ff]" aria-label="Zoom out" title="Zoom out"><ZoomOut className="w-4 h-4" /></button>
          <span className="min-w-12 text-center text-xs font-semibold">{Math.round(zoomLevel * 100)}%</span>
          <button type="button" onClick={() => changeZoom(0.1)} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border-2 border-[#2b2140] bg-white text-[#2b2140] shadow-[2px_2px_0_#2b2140] hover:bg-[#e8f4ff]" aria-label="Zoom in" title="Zoom in"><ZoomIn className="w-4 h-4" /></button>
          <button type="button" onClick={handleReset} className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border-2 border-[#2b2140] bg-white text-[#2b2140] shadow-[2px_2px_0_#2b2140] hover:bg-[#ffdae2]" aria-label="Reset" title="Reset"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#2b2140] bg-[#e8f4ff] p-3 shadow-[4px_4px_0_rgba(43,33,64,0.14)]">
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_COLORS.map((color) => (
            <button key={color} type="button" onClick={() => setSelectedColor(color)} aria-label={`Select ${color}`} aria-pressed={selectedColor === color} className={`h-11 w-11 rounded-full border-2 border-[#2b2140] ${selectedColor === color ? "scale-110 ring-2 ring-[#8b5cf6] ring-offset-2" : ""}`} style={{ backgroundColor: color }} />
          ))}
          <label className="flex min-h-11 items-center gap-2 text-xs font-semibold text-[#2b2140] ml-2">
            Custom
            <input type="color" value={selectedColor} onChange={(event) => setSelectedColor(event.target.value)} className="w-8 h-8 rounded cursor-pointer bg-transparent" />
          </label>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-xs font-semibold text-[#2b2140]">
          Brush
          <input type="range" min="4" max="40" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} />
          <span className="w-8 text-right">{brushSize}</span>
        </label>
      </div>

      <div className="printable-artwork relative min-h-[320px] min-w-0 overflow-auto rounded-2xl border-2 border-[#2b2140] bg-white p-2 shadow-[inset_0_2px_8px_rgba(43,33,64,0.12)] sm:min-h-[420px] sm:p-4">
        <div
          className="relative mx-auto w-full max-w-3xl"
          style={{ aspectRatio: String(rasterRatio || aspectRatio), transform: `scale(${zoomLevel})`, transformOrigin: "center" }}
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full touch-none block"
            style={{ cursor: activeTool === "fill" ? "crosshair" : activeTool === "brush" ? "crosshair" : "cell" }}
            onPointerDown={activeTool === "fill" ? handleFill : startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onPointerLeave={stopDrawing}
            aria-label={`Coloring area for ${title}`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={handleSaveLocal} className="cc-btn cc-btn-primary">
          {savedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {savedSuccess ? "Saved" : "Save"}
        </button>
        <button type="button" disabled={downloading} aria-busy={downloading} onClick={() => void handleDownload()} className="cc-btn cc-btn-dark disabled:opacity-50"><Download aria-hidden="true" className="w-4 h-4" /><span aria-live="polite">{downloading ? "Creating PNG…" : "Download PNG"}</span></button>
        <button type="button" onClick={handlePrint} className="cc-btn cc-btn-print"><Printer className="w-4 h-4" />Print</button>
        <button type="button" onClick={handleReset} className="cc-btn cc-btn-soft"><Sparkles className="w-4 h-4" />Start Over</button>
        <button type="button" onClick={() => { const editor = canvasRef.current?.closest(".cc-editor"); void editor?.requestFullscreen?.().catch(() => {}); }} className="cc-btn cc-btn-outline"><Maximize2 className="w-4 h-4" />Fullscreen</button>
      </div>
    </div>
  );
}
