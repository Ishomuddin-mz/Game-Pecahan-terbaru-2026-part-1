import { useEffect, useRef, useState } from 'react';
import type { DragRound } from '../game/types';
import { FractionVisual, FractionLabel } from './FractionVisual';

interface Props {
  round: DragRound;
  matched: Record<string, string>;
  wrongFlash: string | null;
  onDrop: (labelId: string, visualId: string, rect: DOMRect) => void;
}

export function DragDropArea({ round, matched, wrongFlash, onDrop }: Props) {
  const [dragging, setDragging] = useState<{
    visualId: string;
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
  } | null>(null);
  const [hoverLabelId, setHoverLabelId] = useState<string | null>(null);
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const draggingRef = useRef(dragging);
  draggingRef.current = dragging;

  // Ids of visuals that are already matched (should be hidden/faded)
  const usedVisualIds = new Set(Object.values(matched));

  const findLabelAt = (x: number, y: number): string | null => {
    for (const id in labelRefs.current) {
      const el = labelRefs.current[id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return id;
      }
    }
    return null;
  };

  // Pointer / touch handling
  useEffect(() => {
    const handleMove = (clientX: number, clientY: number) => {
      const d = draggingRef.current;
      if (!d) return;
      setDragging({
        ...d,
        x: clientX - d.offsetX,
        y: clientY - d.offsetY,
      });
      const overId = findLabelAt(clientX, clientY);
      setHoverLabelId(overId);
    };

    const handleEnd = (clientX: number, clientY: number) => {
      const d = draggingRef.current;
      if (!d) return;
      const labelId = findLabelAt(clientX, clientY);
      if (labelId && !matched[labelId]) {
        const el = labelRefs.current[labelId];
        if (el) {
          onDrop(labelId, d.visualId, el.getBoundingClientRect());
        }
      }
      setDragging(null);
      setHoverLabelId(null);
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onMouseUp = (e: MouseEvent) => handleEnd(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (t) handleEnd(t.clientX, t.clientY);
    };

    if (dragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', onTouchEnd);
      window.addEventListener('touchcancel', onTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [dragging, matched, onDrop]);

  const startDrag = (visualId: string, clientX: number, clientY: number, e: HTMLElement) => {
    const rect = e.getBoundingClientRect();
    setDragging({
      visualId,
      x: rect.left,
      y: rect.top,
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top,
      startX: rect.left,
      startY: rect.top,
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 px-3 pb-4 flex-1 overflow-hidden">
      {/* Prompt */}
      <div className="text-center">
        <p className="text-white font-bold text-base md:text-lg" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          🎯 Seret gambar pecahan ke label yang cocok!
        </p>
      </div>

      {/* Draggable visuals row */}
      <div className="w-full max-w-md">
        <p className="text-xs text-purple-300 mb-2 text-center uppercase tracking-widest font-bold">Gambar Pecahan</p>
        <div className="flex flex-wrap justify-center gap-3 bg-white/5 border border-white/15 rounded-2xl p-3 min-h-[110px]">
          {round.visuals.map((v) => {
            const isUsed = usedVisualIds.has(v.id);
            const isDragging = dragging?.visualId === v.id;
            if (isUsed) {
              return (
                <div key={v.id} className="w-[88px] h-[88px] rounded-xl bg-green-500/15 border-2 border-green-400/40 flex items-center justify-center">
                  <span className="text-3xl">✅</span>
                </div>
              );
            }
            return (
              <div
                key={v.id}
                onMouseDown={(e) => {
                  e.preventDefault();
                  startDrag(v.id, e.clientX, e.clientY, e.currentTarget);
                }}
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (t) startDrag(v.id, t.clientX, t.clientY, e.currentTarget);
                }}
                className={`w-[88px] h-[88px] rounded-xl bg-gradient-to-br from-blue-600/70 to-indigo-700/70 border-2 border-blue-400/60 flex items-center justify-center cursor-grab active:cursor-grabbing select-none transition-transform ${
                  isDragging ? 'opacity-30 scale-95' : 'hover:scale-105'
                }`}
                style={{
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
                  touchAction: 'none',
                  WebkitUserSelect: 'none',
                }}
              >
                <FractionVisual fraction={v.fraction} size={64} shape="circle" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Drop target labels */}
      <div className="w-full max-w-md">
        <p className="text-xs text-yellow-300 mb-2 text-center uppercase tracking-widest font-bold">Zona Drop (Label)</p>
        <div className="grid grid-cols-2 gap-3">
          {round.labels.map((l) => {
            const isMatched = !!matched[l.id];
            const isHover = hoverLabelId === l.id && !isMatched;
            const isWrong = wrongFlash === l.id;
            return (
              <div
                key={l.id}
                ref={(el) => { labelRefs.current[l.id] = el; }}
                className={`relative rounded-2xl border-2 border-dashed p-3 flex flex-col items-center justify-center gap-1 transition-all duration-150 min-h-[100px] ${
                  isMatched
                    ? 'bg-green-500/25 border-green-400 border-solid scale-100'
                    : isWrong
                    ? 'bg-red-500/25 border-red-400 border-solid animate-pulse'
                    : isHover
                    ? 'bg-yellow-400/25 border-yellow-300 scale-105'
                    : 'bg-white/8 border-white/30'
                }`}
                style={{
                  boxShadow: isHover
                    ? '0 0 20px rgba(250,204,21,0.5)'
                    : isMatched
                    ? '0 0 15px rgba(74,222,128,0.4)'
                    : undefined,
                }}
              >
                <FractionLabel
                  numerator={l.fraction.numerator}
                  denominator={l.fraction.denominator}
                  size="lg"
                  color={isMatched ? '#4ADE80' : 'white'}
                />
                {isMatched && (
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-green-400 flex items-center justify-center text-lg font-black text-white">
                    ✓
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-purple-300 font-bold">
          {Object.keys(matched).length} / {round.labels.length} cocok
        </span>
      </div>

      {/* Floating dragged item */}
      {dragging && (
        <div
          className="fixed pointer-events-none z-40 w-[88px] h-[88px] rounded-xl bg-gradient-to-br from-yellow-500/90 to-orange-500/90 border-2 border-yellow-300 flex items-center justify-center"
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: 'scale(1.15) rotate(-3deg)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.5), 0 0 30px rgba(250,204,21,0.6)',
          }}
        >
          <FractionVisual
            fraction={round.visuals.find((v) => v.id === dragging.visualId)!.fraction}
            size={64}
            shape="circle"
          />
        </div>
      )}
    </div>
  );
}
