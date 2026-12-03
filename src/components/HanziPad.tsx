import { useEffect, useRef, useState } from 'react';

interface HanziPadProps {
  character: string;
}

/** Interactive 米字格 (Mi-zi-ge) calligraphy grid canvas for practicing Hanzi strokes. */
export function HanziPad({ character }: HanziPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [showGuide, setShowGuide] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);

  const drawGrid = (ctx: CanvasRenderingContext2D, size: number) => {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.strokeStyle = '#c8b49d';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(size, size);
    ctx.moveTo(size, 0);
    ctx.lineTo(0, size);
    ctx.stroke();
    ctx.restore();

    if (showGuide && character) {
      ctx.save();
      ctx.fillStyle = 'rgba(163, 38, 29, 0.16)';
      ctx.font = `600 ${Math.round(size * 0.72)}px "Noto Serif SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(character[0], size / 2, size / 2 + 6);
      ctx.restore();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGrid(ctx, canvas.width);
    setStrokeCount(0);
  }, [character, showGuide]);

  const pointFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = pointFromEvent(e);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#1d1916';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setStrokeCount((n) => n + 1);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = pointFromEvent(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawGrid(ctx, canvas.width);
    setStrokeCount(0);
  };

  return (
    <div className="mizige-wrap">
      <canvas
        ref={canvasRef}
        width={220}
        height={220}
        className="mizige-canvas"
        aria-label={`Ô tập viết chữ Hán ${character}`}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      />
      <div className="row">
        <button type="button" className="btn btn-sm" onClick={clearPad}>
          Xóa bảng viết
        </button>
        <button
          type="button"
          className="btn btn-sm"
          aria-pressed={showGuide}
          onClick={() => setShowGuide((v) => !v)}
        >
          {showGuide ? 'Ẩn chữ mờ' : 'Hiện chữ mờ'}
        </button>
        <span className="page-meta">Số nét đã vẽ: {strokeCount}</span>
      </div>
    </div>
  );
}
