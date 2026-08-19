import React, { useRef, useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  Sparkles,
  Zap,
  Split,
  Layers,
  Crop,
  Sliders,
  Move,
  RotateCw,
  Eye,
  Languages,
  Mic,
  Grid,
  Crosshair,
  Repeat
} from 'lucide-react';
import { TimelineClip, TimelineTrack } from '../types/editor';
import { WebGLVideoRenderer } from '../services/webglRenderer';
import { TransformGizmo } from './TransformGizmo';
import { getClipZIndex } from '../utils/timelineUtils';

interface PreviewPlayerProps {
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  clips: TimelineClip[];
  tracks: TimelineTrack[];
  activeClip: TimelineClip | null;
  aspectRatio: '16:9' | '9:16' | '1:1' | '21:9';
  setAspectRatio: (ratio: '16:9' | '9:16' | '1:1' | '21:9') => void;
  onSelectClip?: (clipId: string | null) => void;
  onUpdateClip?: (clip: TimelineClip) => void;
  onDeleteClip?: (clipId: string) => void;
  onDuplicateClip?: (clipId: string) => void;
  onOpenSubtitleStudio?: () => void;
  onOpenSceneNarration?: () => void;
}

export const PreviewPlayer: React.FC<PreviewPlayerProps> = ({
  currentTime,
  totalDuration,
  isPlaying,
  onPlayPause,
  onSeek,
  clips,
  tracks,
  activeClip,
  aspectRatio,
  setAspectRatio,
  onSelectClip,
  onUpdateClip,
  onDeleteClip,
  onDuplicateClip,
  onOpenSubtitleStudio,
  onOpenSceneNarration
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const webglRendererRef = useRef<WebGLVideoRenderer | null>(null);

  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [splitScreenMode, setSplitScreenMode] = useState(false);
  const [splitRatio, setSplitRatio] = useState(0.5);
  const [showSafeMargin, setShowSafeMargin] = useState(false);
  const [showCenterGuide, setShowCenterGuide] = useState(false);
  const [previewQuality, setPreviewQuality] = useState<'full' | 'half'>('full');
  const [containerRect, setContainerRect] = useState<DOMRect | null>(null);

  // Initialize WebGL Renderer
  useEffect(() => {
    if (canvasRef.current && !webglRendererRef.current) {
      try {
        webglRendererRef.current = new WebGLVideoRenderer(canvasRef.current);
      } catch (e) {
        console.error('Failed to initialize WebGL2 Video Renderer:', e);
      }
    }

    return () => {
      if (webglRendererRef.current) {
        webglRendererRef.current.dispose();
        webglRendererRef.current = null;
      }
    };
  }, []);

  // Update container bounding rect on mount & resize
  useEffect(() => {
    const updateRect = () => {
      if (stageContainerRef.current) {
        setContainerRect(stageContainerRef.current.getBoundingClientRect());
      }
    };
    updateRect();
    const ro = new ResizeObserver(updateRect);
    if (stageContainerRef.current) {
      ro.observe(stageContainerRef.current);
    }
    window.addEventListener('resize', updateRect);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateRect);
    };
  }, [aspectRatio]);

  // Find all active clips at currentTime
  const activeClipsAtTime = clips.filter(
    (c) => currentTime >= c.startTime && currentTime <= c.startTime + c.duration
  );

  // Sort active clips based on Track Layering Rule (Track on top of timeline list has highest z-index)
  const sortedClipsByLayer = [...activeClipsAtTime].sort((a, b) => {
    return getClipZIndex(a, tracks) - getClipZIndex(b, tracks);
  });

  // Base background video clip (lowest video track or active video)
  const activeVideoClip = activeClipsAtTime.find((c) => c.type === 'video') || null;

  // Sync HTML5 video playhead with timeline currentTime
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (activeVideoClip) {
      const clipOffset = (currentTime - activeVideoClip.startTime) * activeVideoClip.speed;
      const targetTime = activeVideoClip.sourceOffset + clipOffset;

      if (Math.abs(video.currentTime - targetTime) > 0.12) {
        video.currentTime = targetTime;
      }
    }

    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [currentTime, isPlaying, activeVideoClip]);

  // Handle Video Loop or Timeline Loop
  useEffect(() => {
    if (currentTime >= totalDuration && isPlaying) {
      if (isLooping) {
        onSeek(0);
      } else {
        onPlayPause();
      }
    }
  }, [currentTime, totalDuration, isPlaying, isLooping, onSeek, onPlayPause]);

  // Real-time WebGL Render Loop for background video
  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      if (canvasRef.current && webglRendererRef.current) {
        const video = videoRef.current;
        if (video && video.readyState >= 2) {
          const properties = activeVideoClip || {
            brightness: 0,
            contrast: 1,
            saturation: 1,
            temperature: 0,
            tint: 0,
            sharpness: 0,
            shaderEffect: 'none' as const
          };

          webglRendererRef.current.renderFrame(
            video,
            properties,
            splitScreenMode,
            splitRatio
          );
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [activeVideoClip, splitScreenMode, splitRatio]);

  // Step Frame Helper (1/60th second)
  const stepFrame = (frames: number) => {
    const frameTime = 1 / 60;
    const newTime = Math.max(0, Math.min(totalDuration, currentTime + frames * frameTime));
    onSeek(newTime);
  };

  // Format Timecode HH:MM:SS.mmm
  const formatTimecode = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  };

  // Safe CSS class mapping for 7-color text effects
  const getTextEffectClass = (effect?: string) => {
    switch (effect) {
      case 'rainbow_flash':
        return 'text-effect-rainbow-flash';
      case 'rainbow_wave':
        return 'text-effect-rainbow-wave';
      case 'disco_strobe':
        return 'text-effect-disco-strobe';
      case 'cyberpunk_glow':
        return 'text-effect-cyberpunk-glow';
      case 'fire_pulse':
        return 'text-effect-fire-pulse';
      case 'gold_luxury':
        return 'text-effect-gold-luxury';
      case 'hologram_neon':
        return 'text-effect-hologram-neon';
      default:
        return '';
    }
  };

  // Fixed Aspect Ratio Container Styles
  const getStageBoxStyle = () => {
    switch (aspectRatio) {
      case '9:16':
        return 'w-auto h-full max-h-[480px] aspect-[9/16]';
      case '1:1':
        return 'w-auto h-full max-h-[480px] aspect-square';
      case '21:9':
        return 'w-full max-w-[820px] max-h-full aspect-[21/9]';
      case '16:9':
      default:
        return 'w-full max-w-[760px] max-h-full aspect-video';
    }
  };

  const isActiveClipVisible = activeClip
    ? currentTime >= activeClip.startTime && currentTime <= activeClip.startTime + activeClip.duration
    : false;

  return (
    <div
      id="preview-player-root"
      className="flex-1 flex flex-col bg-[#0b0e14] border-x border-[#1e2636] min-h-0 min-w-0 overflow-hidden select-none"
    >
      {/* Top Controls Bar (Aspect ratio, Zoom, Quality, Split Screen) */}
      <div className="h-10 bg-[#10141e] border-b border-[#1f2738] px-3.5 flex items-center justify-between shrink-0 whitespace-nowrap">
        {/* Left: Aspect Ratio Selectors */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-400 mr-1 hidden sm:inline">Khung Hình:</span>
          {(['16:9', '9:16', '1:1', '21:9'] as const).map((ratio) => (
            <button
              key={ratio}
              onClick={() => setAspectRatio(ratio)}
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold transition-all ${
                aspectRatio === ratio
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-[#141926] text-slate-300 hover:text-white hover:bg-[#1f283a] border border-[#1f2738]'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>

        {/* Center: Stage Dimensions Label */}
        <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-[#141926] px-2.5 py-0.5 rounded-md border border-[#1f2738]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-slate-300 font-semibold">
            {aspectRatio === '16:9'
              ? '1920×1080 (16:9)'
              : aspectRatio === '9:16'
              ? '1080×1920 (9:16)'
              : aspectRatio === '1:1'
              ? '1080×1080 (1:1)'
              : '2560×1080 (21:9)'}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-400 font-medium">Stage Viewport</span>
        </div>

        {/* Right: Viewport Helpers (Guides, Split Screen, Quality) */}
        <div className="flex items-center gap-2">
          {/* Safe Margins Toggle */}
          <button
            onClick={() => setShowSafeMargin(!showSafeMargin)}
            className={`p-1.5 rounded-md text-xs transition-colors ${
              showSafeMargin
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white bg-[#151b27] border border-[#232d3f]'
            }`}
            title="Bật/Tắt Khung An Toàn (Safe Margin 90%/80%)"
          >
            <Crop className="w-3.5 h-3.5" />
          </button>

          {/* Center Crosshair Guide Toggle */}
          <button
            onClick={() => setShowCenterGuide(!showCenterGuide)}
            className={`p-1.5 rounded-md text-xs transition-colors ${
              showCenterGuide
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-white bg-[#151b27] border border-[#232d3f]'
            }`}
            title="Bật/Tắt Tâm Canh Giữa (Center Crosshair Guide)"
          >
            <Crosshair className="w-3.5 h-3.5" />
          </button>

          {/* Split Screen RAW vs Filter */}
          <button
            onClick={() => setSplitScreenMode(!splitScreenMode)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
              splitScreenMode
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white bg-[#151b27] border border-[#232d3f]'
            }`}
            title="Chế độ so sánh Split Screen Trước & Sau lọc màu"
          >
            <Split className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Split A/B</span>
          </button>

          {/* Quality Toggle */}
          <div className="flex items-center bg-[#151b27] p-0.5 rounded-md border border-[#232d3f] text-[10px] font-mono">
            <button
              onClick={() => setPreviewQuality('full')}
              className={`px-2 py-0.5 rounded ${
                previewQuality === 'full'
                  ? 'bg-emerald-500/25 text-emerald-300 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Full
            </button>
            <button
              onClick={() => setPreviewQuality('half')}
              className={`px-2 py-0.5 rounded ${
                previewQuality === 'half'
                  ? 'bg-cyan-500/25 text-cyan-300 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              1/2
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas Viewport Area (Rock-Solid Fixed Screen Center) */}
      <div className="flex-1 flex items-center justify-center relative min-h-0 p-3 overflow-hidden bg-[#07090e]">
        <div
          ref={stageContainerRef}
          className={`relative ${getStageBoxStyle()} bg-black rounded-lg overflow-hidden shadow-2xl border border-[#1f2838] flex items-center justify-center select-none`}
          onClick={() => {
            if (activeVideoClip && onSelectClip) {
              onSelectClip(activeVideoClip.id);
            }
          }}
        >
          {/* Hidden Video element acting as texture source */}
          <video
            ref={videoRef}
            src={
              activeVideoClip
                ? activeVideoClip.assetId === 'asset-drone-ocean'
                  ? 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-sea-waves-reaching-the-beach-41544-large.mp4'
                  : activeVideoClip.assetId === 'asset-retro-gaming-720p'
                  ? 'https://assets.mixkit.co/videos/preview/mixkit-colored-smoke-in-a-dark-room-41538-large.mp4'
                  : 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-cars-at-night-41551-large.mp4'
                : 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-cars-at-night-41551-large.mp4'
            }
            crossOrigin="anonymous"
            playsInline
            muted={isMuted}
            className="hidden"
          />

          {/* Base WebGL Accelerated Video Canvas */}
          <canvas
            ref={canvasRef}
            width={1920}
            height={1080}
            className="w-full h-full object-contain pointer-events-none"
          />

          {/* Center Crosshair Guide Overlay */}
          {showCenterGuide && (
            <div className="absolute inset-0 pointer-events-none z-50">
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-cyan-400/40" />
              <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-cyan-400/40" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-cyan-400/40" />
            </div>
          )}

          {/* Safe Margins Overlay */}
          {showSafeMargin && (
            <div className="absolute inset-0 pointer-events-none z-50">
              <div className="absolute inset-[5%] border border-cyan-500/40 border-dashed rounded" />
              <div className="absolute inset-[10%] border border-amber-500/40 rounded" />
              <div className="absolute top-2 left-2 text-[9px] font-mono text-cyan-400 bg-black/70 px-1.5 py-0.5 rounded border border-cyan-500/30">
                Action & Title Safe (90% / 80%)
              </div>
            </div>
          )}

          {/* Render Active Layer Elements (Layered by Track Z-Index) */}
          {sortedClipsByLayer.map((clip) => {
            const zIndex = getClipZIndex(clip, tracks);
            const isSelected = activeClip?.id === clip.id;
            const clipScaleX = clip.scaleX !== undefined ? clip.scaleX : clip.scale || 1.0;
            const clipScaleY = clip.scaleY !== undefined ? clip.scaleY : clip.scale || 1.0;

            // 1. Image Elements
            if (clip.type === 'image') {
              return (
                <div
                  key={clip.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectClip) onSelectClip(clip.id);
                  }}
                  style={{
                    position: 'absolute',
                    top: `${50 + clip.positionY / 2}%`,
                    left: `${50 + clip.positionX / 2}%`,
                    transform: `translate(-50%, -50%) rotate(${clip.rotation}deg) scale(${clipScaleX}, ${clipScaleY}) scaleX(${
                      clip.flipH ? -1 : 1
                    }) scaleY(${clip.flipV ? -1 : 1})`,
                    opacity: clip.opacity,
                    zIndex: zIndex,
                    cursor: 'pointer'
                  }}
                  className={`transition-all ${isSelected ? 'ring-2 ring-cyan-400 shadow-xl' : ''}`}
                >
                  <img
                    src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80"
                    alt={clip.name}
                    className="max-w-[280px] max-h-[200px] object-cover rounded-lg shadow-2xl pointer-events-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
              );
            }

            // 2. Masking Cover Overlays (Lớp che phụ đề cũ / Blur bar)
            if (clip.isMaskOverlay) {
              return (
                <div
                  key={clip.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectClip) onSelectClip(clip.id);
                  }}
                  style={{
                    position: 'absolute',
                    top: `${50 + clip.positionY / 2}%`,
                    left: `${50 + clip.positionX / 2}%`,
                    width: `${clip.maskWidthPercent || 85}%`,
                    height: `${clip.maskHeightPercent || 14}%`,
                    transform: `translate(-50%, -50%) rotate(${clip.rotation}deg) scale(${clipScaleX}, ${clipScaleY}) scaleX(${
                      clip.flipH ? -1 : 1
                    }) scaleY(${clip.flipV ? -1 : 1})`,
                    backgroundColor: clip.maskColor || '#000000',
                    opacity: clip.maskOpacity !== undefined ? clip.maskOpacity : 0.85,
                    backdropFilter: `blur(${clip.maskBlur || 4}px)`,
                    zIndex: zIndex,
                    cursor: 'pointer'
                  }}
                  className={`rounded-xl border border-white/10 transition-all ${
                    isSelected ? 'ring-2 ring-cyan-400 shadow-2xl' : ''
                  }`}
                  title="Lớp che phủ phụ đề cũ"
                />
              );
            }

            // 3. Text & Subtitle Elements (with 7-color rainbow effects & free-size scaling)
            if (clip.type === 'text') {
              const effectClass = getTextEffectClass(clip.textEffect);

              return (
                <div
                  key={clip.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectClip) onSelectClip(clip.id);
                  }}
                  style={{
                    position: 'absolute',
                    top: `${50 + clip.positionY / 2}%`,
                    left: `${50 + clip.positionX / 2}%`,
                    transform: `translate(-50%, -50%) rotate(${clip.rotation}deg) scale(${clipScaleX}, ${clipScaleY}) scaleX(${
                      clip.flipH ? -1 : 1
                    }) scaleY(${clip.flipV ? -1 : 1})`,
                    fontSize: `${clip.fontSize || 30}px`,
                    fontFamily: clip.fontFamily || 'Plus Jakarta Sans',
                    color: clip.textColor || '#38bdf8',
                    textShadow: clip.shadow ? '0 2px 10px rgba(0,0,0,0.9)' : 'none',
                    WebkitTextStroke: `${clip.strokeWidth || 1}px ${clip.strokeColor || '#000'}`,
                    backgroundColor: clip.backgroundColor || 'transparent',
                    opacity: clip.opacity,
                    zIndex: zIndex,
                    cursor: 'pointer'
                  }}
                  className={`px-3 py-1 rounded-lg font-bold tracking-wide transition-all text-center whitespace-pre-line drop-shadow-md hover:ring-2 hover:ring-cyan-400/60 ${effectClass} ${
                    isSelected ? 'ring-2 ring-cyan-400 shadow-xl' : ''
                  }`}
                >
                  {clip.textContent}
                </div>
              );
            }

            return null;
          })}

          {/* Interactive Transform Gizmo (Direct Free-Size Scale, Rotate, Move) */}
          {isActiveClipVisible && activeClip && onUpdateClip && (
            <TransformGizmo
              clip={activeClip}
              containerRect={containerRect}
              onUpdateClip={onUpdateClip}
              onDeleteClip={onDeleteClip}
              onDuplicateClip={onDuplicateClip}
            />
          )}

          {/* Split Screen Slider Control */}
          {splitScreenMode && (
            <div className="absolute inset-0 pointer-events-auto flex items-center z-40">
              <div
                style={{ left: `${splitRatio * 100}%` }}
                className="absolute top-0 bottom-0 w-1 bg-cyan-400 shadow-lg shadow-cyan-500/50 cursor-ew-resize z-40"
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center font-bold text-[10px] shadow-lg">
                  <Split className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="absolute top-3 left-3 bg-black/80 text-cyan-400 font-mono text-[10px] px-2 py-0.5 rounded border border-cyan-500/30 z-40">
                RAW SOURCE (CUVID)
              </div>
              <div className="absolute top-3 right-3 bg-black/80 text-emerald-400 font-mono text-[10px] px-2 py-0.5 rounded border border-emerald-500/30 z-40">
                CUDA SHADER / REAL-ESRGAN AI
              </div>

              <input
                type="range"
                min="0.05"
                max="0.95"
                step="0.01"
                value={splitRatio}
                onChange={(e) => setSplitRatio(parseFloat(e.target.value))}
                className="absolute inset-0 opacity-0 cursor-ew-resize z-30 w-full h-full"
              />
            </div>
          )}

          {/* GPU Hardware Badge on Canvas */}
          <div className="absolute bottom-2.5 left-2.5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-[#20293a] flex items-center gap-2 text-[10px] font-mono text-slate-300 z-30 pointer-events-none">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <Zap className="w-3 h-3 fill-emerald-400/30" />
              <span>GTX 1070 Ti WebGL</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">60.0 FPS</span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-400 font-medium">{activeVideoClip?.shaderEffect || 'No Filter'}</span>
          </div>
        </div>
      </div>

      {/* Bottom Transport Controls Bar (Sleek, perfectly aligned, high contrast) */}
      <div className="h-12 bg-[#10141e] border-t border-[#1f2738] px-4 flex items-center justify-between shrink-0 select-none">
        {/* Timecode Indicators */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-cyan-400 font-bold text-sm tracking-wider">
            {formatTimecode(currentTime)}
          </span>
          <span className="text-slate-600 font-bold">/</span>
          <span className="text-slate-400">{formatTimecode(totalDuration)}</span>
        </div>

        {/* Playback Transport Buttons */}
        <div className="flex items-center gap-2">
          {/* Step 1 Frame Backward */}
          <button
            onClick={() => stepFrame(-1)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a2232] transition-colors"
            title="Lùi 1 khung hình (1/60s)"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause */}
          <button
            id="btn-preview-play-pause"
            onClick={onPlayPause}
            className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/25 transition-transform active:scale-95"
            title="Phát / Tạm dừng (Phím Cách)"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-slate-950" />
            ) : (
              <Play className="w-4 h-4 fill-slate-950 translate-x-0.5" />
            )}
          </button>

          {/* Step 1 Frame Forward */}
          <button
            onClick={() => stepFrame(1)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a2232] transition-colors"
            title="Tiến 1 khung hình (1/60s)"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Loop Toggle */}
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`p-1.5 rounded-lg transition-colors ml-1 ${
              isLooping ? 'text-cyan-400 bg-cyan-950/60' : 'text-slate-500 hover:text-slate-300'
            }`}
            title={isLooping ? 'Đang bật lặp lại (Loop: ON)' : 'Đang tắt lặp lại (Loop: OFF)'}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        {/* Volume & Audio Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a2232] transition-colors"
            title={isMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-slate-300" />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-20 accent-cyan-400 h-1.5 bg-[#1e2637] rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
