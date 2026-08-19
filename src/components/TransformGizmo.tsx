import React, { useState, useEffect } from 'react';
import {
  RotateCw,
  Move,
  Maximize2,
  Trash2,
  Copy,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Unlock,
  Lock,
  Crosshair,
  Sparkles
} from 'lucide-react';
import { TimelineClip } from '../types/editor';

interface TransformGizmoProps {
  clip: TimelineClip;
  containerRect: DOMRect | null;
  onUpdateClip: (updated: TimelineClip) => void;
  onDeleteClip?: (clipId: string) => void;
  onDuplicateClip?: (clipId: string) => void;
}

type DragMode =
  | 'move'
  | 'scale-tl'
  | 'scale-tr'
  | 'scale-br'
  | 'scale-bl'
  | 'scale-t'
  | 'scale-b'
  | 'scale-l'
  | 'scale-r'
  | 'rotate'
  | null;

export const TransformGizmo: React.FC<TransformGizmoProps> = ({
  clip,
  containerRect,
  onUpdateClip,
  onDeleteClip,
  onDuplicateClip
}) => {
  const [dragMode, setDragMode] = useState<DragMode>(null);
  const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [initialClipState, setInitialClipState] = useState<TimelineClip>({ ...clip });
  const [showGuides, setShowGuides] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });

  // Effective scales (defaults to uniform scale if scaleX / scaleY not set)
  const currentScaleX = clip.scaleX !== undefined ? clip.scaleX : clip.scale || 1.0;
  const currentScaleY = clip.scaleY !== undefined ? clip.scaleY : clip.scale || 1.0;
  const isLocked = clip.lockAspectRatio ?? false;

  // Start dragging handles
  const handleStart = (e: React.MouseEvent, mode: DragMode) => {
    e.stopPropagation();
    e.preventDefault();
    setDragMode(mode);
    setDragStartPos({ x: e.clientX, y: e.clientY });
    setInitialClipState({
      ...clip,
      scaleX: clip.scaleX !== undefined ? clip.scaleX : clip.scale || 1.0,
      scaleY: clip.scaleY !== undefined ? clip.scaleY : clip.scale || 1.0
    });
  };

  useEffect(() => {
    if (!dragMode || !containerRect) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStartPos.x;
      const deltaY = e.clientY - dragStartPos.y;

      const containerW = containerRect.width;
      const containerH = containerRect.height;

      const initScaleX = initialClipState.scaleX ?? initialClipState.scale ?? 1.0;
      const initScaleY = initialClipState.scaleY ?? initialClipState.scale ?? 1.0;

      // 1. Move Position (X / Y)
      if (dragMode === 'move') {
        const percentDeltaX = (deltaX / containerW) * 200;
        const percentDeltaY = (deltaY / containerH) * 200;

        let newX = Math.round(initialClipState.positionX + percentDeltaX);
        let newY = Math.round(initialClipState.positionY + percentDeltaY);

        // Clamp
        newX = Math.max(-95, Math.min(95, newX));
        newY = Math.max(-95, Math.min(95, newY));

        // Snapping to Center (0, 0)
        const snapThreshold = 3;
        const snapX = Math.abs(newX) < snapThreshold;
        const snapY = Math.abs(newY) < snapThreshold;

        if (snapX) newX = 0;
        if (snapY) newY = 0;

        setShowGuides({ x: snapX, y: snapY });

        onUpdateClip({
          ...clip,
          positionX: newX,
          positionY: newY
        });
      }
      // 2. Free-Size Edge Scaling: Left & Right (ScaleX)
      else if (dragMode === 'scale-r') {
        const factorX = deltaX / 150;
        const newScaleX = Math.max(0.1, Math.min(4.0, parseFloat((initScaleX + factorX).toFixed(2))));
        const newScaleY = isLocked ? newScaleX : initScaleY;

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleX
        });
      } else if (dragMode === 'scale-l') {
        const factorX = -deltaX / 150;
        const newScaleX = Math.max(0.1, Math.min(4.0, parseFloat((initScaleX + factorX).toFixed(2))));
        const newScaleY = isLocked ? newScaleX : initScaleY;

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleX
        });
      }
      // 3. Free-Size Edge Scaling: Top & Bottom (ScaleY)
      else if (dragMode === 'scale-b') {
        const factorY = deltaY / 150;
        const newScaleY = Math.max(0.1, Math.min(4.0, parseFloat((initScaleY + factorY).toFixed(2))));
        const newScaleX = isLocked ? newScaleY : initScaleX;

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleY
        });
      } else if (dragMode === 'scale-t') {
        const factorY = -deltaY / 150;
        const newScaleY = Math.max(0.1, Math.min(4.0, parseFloat((initScaleY + factorY).toFixed(2))));
        const newScaleX = isLocked ? newScaleY : initScaleX;

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleY
        });
      }
      // 4. Free-Size Corner Scaling (Both X & Y simultaneously)
      else if (dragMode === 'scale-br') {
        const factorX = deltaX / 150;
        const factorY = deltaY / 150;

        const newScaleX = Math.max(0.1, Math.min(4.0, parseFloat((initScaleX + factorX).toFixed(2))));
        const newScaleY = isLocked
          ? newScaleX
          : Math.max(0.1, Math.min(4.0, parseFloat((initScaleY + factorY).toFixed(2))));

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleX
        });
      } else if (dragMode === 'scale-tl') {
        const factorX = -deltaX / 150;
        const factorY = -deltaY / 150;

        const newScaleX = Math.max(0.1, Math.min(4.0, parseFloat((initScaleX + factorX).toFixed(2))));
        const newScaleY = isLocked
          ? newScaleX
          : Math.max(0.1, Math.min(4.0, parseFloat((initScaleY + factorY).toFixed(2))));

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleX
        });
      } else if (dragMode === 'scale-tr') {
        const factorX = deltaX / 150;
        const factorY = -deltaY / 150;

        const newScaleX = Math.max(0.1, Math.min(4.0, parseFloat((initScaleX + factorX).toFixed(2))));
        const newScaleY = isLocked
          ? newScaleX
          : Math.max(0.1, Math.min(4.0, parseFloat((initScaleY + factorY).toFixed(2))));

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleX
        });
      } else if (dragMode === 'scale-bl') {
        const factorX = -deltaX / 150;
        const factorY = deltaY / 150;

        const newScaleX = Math.max(0.1, Math.min(4.0, parseFloat((initScaleX + factorX).toFixed(2))));
        const newScaleY = isLocked
          ? newScaleX
          : Math.max(0.1, Math.min(4.0, parseFloat((initScaleY + factorY).toFixed(2))));

        onUpdateClip({
          ...clip,
          scaleX: newScaleX,
          scaleY: newScaleY,
          scale: newScaleX
        });
      }
      // 5. Rotation
      else if (dragMode === 'rotate') {
        const elemCenterX =
          containerRect.left + containerW / 2 + (initialClipState.positionX / 200) * containerW;
        const elemCenterY =
          containerRect.top + containerH / 2 + (initialClipState.positionY / 200) * containerH;

        const rad = Math.atan2(e.clientY - elemCenterY, e.clientX - elemCenterX);
        let deg = Math.round((rad * 180) / Math.PI) + 90;

        if (deg > 180) deg -= 360;
        if (deg < -180) deg += 360;

        // Snapping to 0, 90, -90, 180
        if (Math.abs(deg) < 4) deg = 0;
        else if (Math.abs(deg - 90) < 4) deg = 90;
        else if (Math.abs(deg + 90) < 4) deg = -90;
        else if (Math.abs(deg - 180) < 4 || Math.abs(deg + 180) < 4) deg = 180;

        onUpdateClip({
          ...clip,
          rotation: deg
        });
      }
    };

    const handleMouseUp = () => {
      setDragMode(null);
      setShowGuides({ x: false, y: false });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragMode, dragStartPos, initialClipState, containerRect, clip, isLocked, onUpdateClip]);

  // Reset transform helper
  const handleResetTransform = () => {
    onUpdateClip({
      ...clip,
      positionX: 0,
      positionY: 0,
      scale: 1.0,
      scaleX: 1.0,
      scaleY: 1.0,
      rotation: 0,
      flipH: false,
      flipV: false
    });
  };

  // Toggle Aspect Ratio Lock
  const handleToggleLock = () => {
    onUpdateClip({
      ...clip,
      lockAspectRatio: !isLocked
    });
  };

  // Toggle Flip Horizontal
  const handleToggleFlipH = () => {
    onUpdateClip({
      ...clip,
      flipH: !clip.flipH
    });
  };

  // Center Position style
  const topPercent = 50 + clip.positionY / 2;
  const leftPercent = 50 + clip.positionX / 2;

  // Base dimensions calculation
  const baseWidth =
    clip.freeWidth ||
    (clip.type === 'text'
      ? Math.max(160, (clip.textContent?.length || 10) * (clip.fontSize || 32) * 0.58)
      : clip.isMaskOverlay
      ? 360
      : 320);

  const baseHeight =
    clip.freeHeight ||
    (clip.type === 'text'
      ? (clip.fontSize || 32) * 1.6
      : clip.isMaskOverlay
      ? 60
      : 180);

  const widthPx = Math.round(baseWidth * currentScaleX);
  const heightPx = Math.round(baseHeight * currentScaleY);

  return (
    <>
      {/* Alignment Snapping Guides */}
      {showGuides.x && (
        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-cyan-400 shadow-md shadow-cyan-400/80 pointer-events-none z-40">
          <span className="absolute top-2 left-1 bg-cyan-950 text-cyan-300 font-mono text-[9px] px-1 rounded border border-cyan-500/50">
            Center X (0%)
          </span>
        </div>
      )}
      {showGuides.y && (
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-cyan-400 shadow-md shadow-cyan-400/80 pointer-events-none z-40">
          <span className="absolute top-1 left-2 bg-cyan-950 text-cyan-300 font-mono text-[9px] px-1 rounded border border-cyan-500/50">
            Center Y (0%)
          </span>
        </div>
      )}

      {/* Main Free-Size Gizmo Bounding Box */}
      <div
        id={`gizmo-${clip.id}`}
        style={{
          top: `${topPercent}%`,
          left: `${leftPercent}%`,
          width: `${widthPx}px`,
          height: `${heightPx}px`,
          transform: `translate(-50%, -50%) rotate(${clip.rotation}deg) scaleX(${
            clip.flipH ? -1 : 1
          }) scaleY(${clip.flipV ? -1 : 1})`,
          transformOrigin: 'center center'
        }}
        onMouseDown={(e) => handleStart(e, 'move')}
        className="absolute z-30 border-2 border-cyan-400 border-dashed rounded-lg cursor-move select-none group/gizmo shadow-2xl shadow-cyan-500/30"
      >
        {/* Rotation Handle (Stem + Top Circle) */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div
            onMouseDown={(e) => handleStart(e, 'rotate')}
            className="w-5 h-5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center justify-center cursor-grab active:cursor-grabbing shadow-lg transition-transform hover:scale-125 border border-white"
            title={`Rotate (${clip.rotation}°)`}
          >
            <RotateCw className="w-3 h-3" />
          </div>
          <div className="w-0.5 h-3 bg-cyan-400" />
        </div>

        {/* 4 Corner Resize Handles (Free-Size Diagonal) */}
        <div
          onMouseDown={(e) => handleStart(e, 'scale-tl')}
          className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-cyan-500 rounded-sm cursor-nwse-resize hover:scale-125 transition-transform shadow-md z-40"
          title="Scale Top-Left (Free Size)"
        />
        <div
          onMouseDown={(e) => handleStart(e, 'scale-tr')}
          className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-cyan-500 rounded-sm cursor-nesw-resize hover:scale-125 transition-transform shadow-md z-40"
          title="Scale Top-Right (Free Size)"
        />
        <div
          onMouseDown={(e) => handleStart(e, 'scale-br')}
          className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-cyan-500 rounded-sm cursor-nwse-resize hover:scale-125 transition-transform shadow-md z-40"
          title="Scale Bottom-Right (Free Size)"
        />
        <div
          onMouseDown={(e) => handleStart(e, 'scale-bl')}
          className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-cyan-500 rounded-sm cursor-nesw-resize hover:scale-125 transition-transform shadow-md z-40"
          title="Scale Bottom-Left (Free Size)"
        />

        {/* 4 Edge Resize Handles (Horizontal / Vertical Stretch) */}
        {/* Top Edge */}
        <div
          onMouseDown={(e) => handleStart(e, 'scale-t')}
          className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-3 bg-cyan-400 hover:bg-cyan-300 border border-white rounded-full cursor-ns-resize hover:scale-110 transition-transform shadow-md z-40"
          title="Scale Height (Kéo dãn chiều dọc lên)"
        />
        {/* Bottom Edge */}
        <div
          onMouseDown={(e) => handleStart(e, 'scale-b')}
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-6 h-3 bg-cyan-400 hover:bg-cyan-300 border border-white rounded-full cursor-ns-resize hover:scale-110 transition-transform shadow-md z-40"
          title="Scale Height (Kéo dãn chiều dọc xuống)"
        />
        {/* Left Edge */}
        <div
          onMouseDown={(e) => handleStart(e, 'scale-l')}
          className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-6 bg-cyan-400 hover:bg-cyan-300 border border-white rounded-full cursor-ew-resize hover:scale-110 transition-transform shadow-md z-40"
          title="Scale Width (Kéo dãn chiều ngang sang trái)"
        />
        {/* Right Edge */}
        <div
          onMouseDown={(e) => handleStart(e, 'scale-r')}
          className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-6 bg-cyan-400 hover:bg-cyan-300 border border-white rounded-full cursor-ew-resize hover:scale-110 transition-transform shadow-md z-40"
          title="Scale Width (Kéo dãn chiều ngang sang phải)"
        />

        {/* Center Move Anchor Crosshair */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50 group-hover/gizmo:opacity-100 transition-opacity">
          <div className="w-6 h-6 rounded-full bg-cyan-500/30 border border-cyan-400 flex items-center justify-center text-cyan-200 shadow-inner">
            <Move className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Floating Quick Action Mini-Toolbar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -bottom-11 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#0e121b]/95 backdrop-blur-md border border-[#263148] rounded-xl px-2.5 py-1.5 shadow-2xl z-50 text-[10px] font-mono text-slate-200 whitespace-nowrap"
        >
          {/* Dimension Info */}
          <span className="text-cyan-300 font-bold px-1 border-r border-slate-700">
            {widthPx}×{heightPx}px ({Math.round(currentScaleX * 100)}%×{Math.round(currentScaleY * 100)}%)
          </span>

          {/* Toggle Lock Aspect Ratio */}
          <button
            onClick={handleToggleLock}
            className={`p-1 rounded flex items-center gap-1 text-[9px] font-sans font-bold transition-all ${
              isLocked
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
            }`}
            title={isLocked ? 'Đang Khóa Tỷ Lệ (Nhấp để mở Free Size)' : 'Đang Free Size Tự Do (Nhấp để khóa tỷ lệ)'}
          >
            {isLocked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-cyan-400" />}
            <span>{isLocked ? 'Khóa' : 'Free Size'}</span>
          </button>

          {/* Flip Horizontal */}
          <button
            onClick={handleToggleFlipH}
            className={`p-1 rounded hover:bg-slate-800 transition-colors ${
              clip.flipH ? 'text-cyan-400 bg-cyan-950/60' : 'text-slate-400 hover:text-white'
            }`}
            title="Lật gương ngang (Flip H)"
          >
            <FlipHorizontal className="w-3 h-3" />
          </button>

          {/* Reset Transform */}
          <button
            onClick={handleResetTransform}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
            title="Reset Vị Trí & Kích Thước (100% Gốc)"
          >
            <RotateCcw className="w-3 h-3" />
          </button>

          {/* Duplicate Clip */}
          {onDuplicateClip && (
            <button
              onClick={() => onDuplicateClip(clip.id)}
              className="p-1 hover:bg-violet-900/60 rounded text-violet-300 hover:text-white transition-colors"
              title="Nhân Bản Phần Tử Này"
            >
              <Copy className="w-3 h-3" />
            </button>
          )}

          {/* Delete Clip */}
          {onDeleteClip && (
            <button
              onClick={() => onDeleteClip(clip.id)}
              className="p-1 hover:bg-rose-900/60 rounded text-rose-400 hover:text-white transition-colors"
              title="Xóa Phần Tử Này"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </>
  );
};
