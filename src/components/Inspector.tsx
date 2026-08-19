import React from 'react';
import {
  Sliders,
  Sparkles,
  Maximize2,
  RotateCw,
  Eye,
  Type,
  Volume2,
  Layers,
  Zap,
  Flame,
  Palette,
  Languages,
  Mic,
  Unlock,
  Lock,
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  Square,
  Check
} from 'lucide-react';
import { TimelineClip, TextColorEffect } from '../types/editor';

interface InspectorProps {
  clip: TimelineClip | null;
  onUpdateClip: (clip: TimelineClip) => void;
  onOpenAiUpscale?: () => void;
  onOpenSubtitleStudio?: () => void;
  onOpenSceneNarration?: () => void;
}

export const Inspector: React.FC<InspectorProps> = ({
  clip,
  onUpdateClip,
  onOpenAiUpscale,
  onOpenSubtitleStudio,
  onOpenSceneNarration
}) => {
  if (!clip) {
    return (
      <div
        id="inspector-container"
        className="w-80 bg-[#10141e] border-l border-[#1f2738] p-5 flex flex-col items-center justify-center text-slate-500 text-center select-none shrink-0"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#151b27] border border-[#232d3f] flex items-center justify-center mb-3">
          <Sliders className="w-6 h-6 text-cyan-400 opacity-60" />
        </div>
        <p className="text-xs font-bold text-slate-200">Không có element nào được chọn</p>
        <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed max-w-[220px]">
          Nhấp vào bất kỳ video, hình ảnh, chữ phụ đề hoặc lớp che trên màn hình / timeline để chỉnh sửa kích thước Free-Size và hiệu ứng.
        </p>
      </div>
    );
  }

  const handleChange = (key: keyof TimelineClip, value: any) => {
    onUpdateClip({
      ...clip,
      [key]: value
    });
  };

  const currentScaleX = clip.scaleX !== undefined ? clip.scaleX : clip.scale || 1.0;
  const currentScaleY = clip.scaleY !== undefined ? clip.scaleY : clip.scale || 1.0;
  const isLocked = clip.lockAspectRatio ?? false;

  // Handle Free-Size Scale X change
  const handleScaleXChange = (val: number) => {
    if (isLocked) {
      onUpdateClip({
        ...clip,
        scaleX: val,
        scaleY: val,
        scale: val
      });
    } else {
      onUpdateClip({
        ...clip,
        scaleX: val,
        scale: val
      });
    }
  };

  // Handle Free-Size Scale Y change
  const handleScaleYChange = (val: number) => {
    if (isLocked) {
      onUpdateClip({
        ...clip,
        scaleX: val,
        scaleY: val,
        scale: val
      });
    } else {
      onUpdateClip({
        ...clip,
        scaleY: val,
        scale: val
      });
    }
  };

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

  return (
    <div
      id="inspector-container"
      className="w-80 bg-[#10141e] border-l border-[#1f2738] flex flex-col select-none overflow-hidden shrink-0"
    >
      {/* Inspector Header (Crisp, aligned with other panels) */}
      <div className="h-11 bg-[#131824] border-b border-[#1f2738] px-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              clip.type === 'video'
                ? 'bg-cyan-400'
                : clip.type === 'audio'
                ? 'bg-emerald-400'
                : clip.type === 'image'
                ? 'bg-purple-400'
                : 'bg-amber-400'
            }`}
          />
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-100 truncate">{clip.name}</h3>
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">
              {clip.isMaskOverlay ? 'Mask Cover' : clip.type} properties
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenSceneNarration && (
            <button
              onClick={onOpenSceneNarration}
              className="flex items-center gap-1 px-2 py-1 rounded bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-slate-950 font-bold text-[10px] shadow-sm transition-all"
              title="AI Thuyết minh theo cảnh"
            >
              <Mic className="w-3 h-3 fill-slate-950" />
              <span>Thuyết Minh AI</span>
            </button>
          )}

          {clip.type === 'video' && onOpenAiUpscale && (
            <button
              onClick={onOpenAiUpscale}
              className="flex items-center gap-1 px-2 py-1 rounded bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-bold text-[10px] shadow-sm transition-all"
              title="Real-ESRGAN CUDA AI Upscale 4K"
            >
              <Sparkles className="w-3 h-3 fill-slate-950" />
              <span>AI 4K</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Properties List */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 custom-scrollbar text-xs">
        {/* 1. FREE-SIZE SCALE & TRANSFORM ENGINE */}
        <div className="bg-[#141926] p-3 rounded-xl border border-[#20293b] space-y-3 shadow-sm">
          <div className="flex items-center justify-between text-slate-200 font-bold pb-1 border-b border-[#20293b]">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Free-Size & Biến Dạng</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handleChange('lockAspectRatio', !isLocked)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                  isLocked
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                }`}
                title={isLocked ? 'Đang Khóa tỷ lệ' : 'Đang Free-Size tự do'}
              >
                {isLocked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-cyan-400" />}
                <span>{isLocked ? 'Khóa Tỷ Lệ' : 'Free Size'}</span>
              </button>

              <button
                onClick={handleResetTransform}
                className="p-1 rounded bg-[#1c2436] hover:bg-[#273248] text-slate-400 hover:text-white"
                title="Reset về mặc định (100%)"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Scale X (Chiều Ngang Free-Size) */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-300 mb-1">
              <span className="font-medium">Scale Ngang (X):</span>
              <span className="font-mono text-cyan-400 font-bold">{Math.round(currentScaleX * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="4.0"
              step="0.05"
              value={currentScaleX}
              onChange={(e) => handleScaleXChange(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
            />
          </div>

          {/* Scale Y (Chiều Dọc Free-Size) */}
          <div>
            <div className="flex justify-between text-[11px] text-slate-300 mb-1">
              <span className="font-medium">Scale Dọc (Y):</span>
              <span className="font-mono text-cyan-400 font-bold">{Math.round(currentScaleY * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="4.0"
              step="0.05"
              value={currentScaleY}
              onChange={(e) => handleScaleYChange(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
            />
          </div>

          {/* Quick Free Size Presets */}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <button
              onClick={() => {
                onUpdateClip({ ...clip, scaleX: 1.0, scaleY: 1.0, scale: 1.0, positionX: 0, positionY: 0 });
              }}
              className="py-1 rounded bg-[#1b2233] hover:bg-[#253046] text-slate-300 text-[10px] font-mono text-center border border-[#232d40]"
            >
              100% Gốc
            </button>
            <button
              onClick={() => {
                onUpdateClip({ ...clip, scaleX: 1.78, scaleY: 1.0, scale: 1.0 });
              }}
              className="py-1 rounded bg-[#1b2233] hover:bg-[#253046] text-cyan-300 text-[10px] font-mono text-center border border-[#232d40]"
            >
              Dãn 16:9
            </button>
            <button
              onClick={() => {
                onUpdateClip({ ...clip, scaleX: 1.0, scaleY: 1.78, scale: 1.0 });
              }}
              className="py-1 rounded bg-[#1b2233] hover:bg-[#253046] text-violet-300 text-[10px] font-mono text-center border border-[#232d40]"
            >
              Dãn 9:16
            </button>
          </div>

          {/* Position X & Y */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Tọa độ X</span>
                <span className="font-mono text-cyan-400">{clip.positionX}%</span>
              </div>
              <input
                type="range"
                min="-95"
                max="95"
                value={clip.positionX}
                onChange={(e) => handleChange('positionX', parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Tọa độ Y</span>
                <span className="font-mono text-cyan-400">{clip.positionY}%</span>
              </div>
              <input
                type="range"
                min="-95"
                max="95"
                value={clip.positionY}
                onChange={(e) => handleChange('positionY', parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>
          </div>

          {/* Rotation & Flip */}
          <div className="grid grid-cols-2 gap-2 pt-1 items-center">
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Góc xoay</span>
                <span className="font-mono text-cyan-400">{clip.rotation}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                value={clip.rotation}
                onChange={(e) => handleChange('rotation', parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>

            <div className="flex items-center gap-1.5 justify-end mt-3">
              <button
                onClick={() => handleChange('flipH', !clip.flipH)}
                className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 ${
                  clip.flipH
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-[#1b2233] text-slate-400 border-[#232d40] hover:text-white'
                }`}
                title="Lật gương ngang"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span className="text-[10px]">Lật H</span>
              </button>

              <button
                onClick={() => handleChange('flipV', !clip.flipV)}
                className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 ${
                  clip.flipV
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-[#1b2233] text-slate-400 border-[#232d40] hover:text-white'
                }`}
                title="Lật gương dọc"
              >
                <FlipVertical className="w-3.5 h-3.5" />
                <span className="text-[10px]">Lật V</span>
              </button>
            </div>
          </div>

          {/* Opacity */}
          <div className="pt-1">
            <div className="flex justify-between text-[11px] text-slate-300 mb-1">
              <span>Độ trong suốt (Opacity)</span>
              <span className="font-mono text-cyan-400">{Math.round(clip.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={clip.opacity}
              onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
            />
          </div>
        </div>

        {/* 2. MASK COVER PROPERTIES (Nếu là lớp che chữ cũ) */}
        {clip.isMaskOverlay && (
          <div className="bg-[#141926] p-3 rounded-xl border border-cyan-500/40 space-y-3 shadow-sm">
            <div className="flex items-center gap-1.5 text-cyan-300 font-bold pb-1 border-b border-[#20293b]">
              <Layers className="w-3.5 h-3.5" />
              <span>Cài đặt Lớp Che Phụ Đề (Mask Cover)</span>
            </div>

            {/* Mask Opacity */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>Độ mờ che phủ</span>
                <span className="font-mono text-cyan-400">
                  {Math.round((clip.maskOpacity !== undefined ? clip.maskOpacity : 0.85) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={clip.maskOpacity !== undefined ? clip.maskOpacity : 0.85}
                onChange={(e) => handleChange('maskOpacity', parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>

            {/* Mask Blur */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>Độ mờ Gaussian Blur</span>
                <span className="font-mono text-cyan-400">{clip.maskBlur || 4}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={clip.maskBlur !== undefined ? clip.maskBlur : 4}
                onChange={(e) => handleChange('maskBlur', parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>
          </div>
        )}

        {/* 3. TEXT & 7-COLOR RAINBOW EFFECTS */}
        {clip.type === 'text' && (
          <div className="bg-[#141926] p-3 rounded-xl border border-[#20293b] space-y-3 shadow-sm">
            <div className="flex items-center justify-between text-amber-400 font-bold pb-1 border-b border-[#20293b]">
              <div className="flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5" />
                <span>Nội Dung & Hiệu Ứng Chữ</span>
              </div>
              {onOpenSubtitleStudio && (
                <button
                  onClick={onOpenSubtitleStudio}
                  className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 font-mono"
                >
                  <Languages className="w-3 h-3" />
                  <span>Dịch AI</span>
                </button>
              )}
            </div>

            {/* Textarea */}
            <div>
              <textarea
                value={clip.textContent || ''}
                onChange={(e) => handleChange('textContent', e.target.value)}
                rows={2}
                placeholder="Nhập nội dung phụ đề/chữ..."
                className="w-full bg-[#0b0e14] border border-[#232d3f] rounded-lg p-2 text-xs text-slate-200 outline-none focus:border-cyan-400 font-medium resize-none"
              />
            </div>

            {/* 7-Color Rainbow Effects Selector */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-300">
                Hiệu ứng đổi màu / Nhấp nháy 7 màu:
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {[
                  { id: 'rainbow_flash', label: '🌈 Nhấp nháy 7 màu', class: 'text-effect-rainbow-flash' },
                  { id: 'rainbow_wave', label: '🌊 Sóng màu Wave', class: 'text-effect-rainbow-wave' },
                  { id: 'disco_strobe', label: '⚡ Disco Strobe', class: 'text-effect-disco-strobe' },
                  { id: 'fire_pulse', label: '🔥 Fire Pulse', class: 'text-effect-fire-pulse' },
                  { id: 'cyberpunk_glow', label: '🔮 Cyberpunk', class: 'text-effect-cyberpunk-glow' },
                  { id: 'gold_luxury', label: '👑 Gold Luxury', class: 'text-effect-gold-luxury' },
                  { id: 'hologram_neon', label: '✨ Hologram Neon', class: 'text-effect-hologram-neon' },
                  { id: 'none', label: 'Không hiệu ứng', class: 'text-slate-400' }
                ].map((eff) => (
                  <button
                    key={eff.id}
                    type="button"
                    onClick={() => handleChange('textEffect', eff.id as TextColorEffect)}
                    className={`p-1.5 rounded-lg border text-left transition-all ${
                      (clip.textEffect || 'none') === eff.id
                        ? 'border-cyan-400 bg-cyan-950/50 ring-1 ring-cyan-400 font-bold'
                        : 'border-[#232d3f] bg-[#0b0e14] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span className={`block font-semibold truncate ${eff.class}`}>{eff.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size & Colors */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Cỡ chữ (px):</label>
                <input
                  type="number"
                  min="12"
                  max="120"
                  value={clip.fontSize || 32}
                  onChange={(e) => handleChange('fontSize', parseInt(e.target.value) || 32)}
                  className="w-full bg-[#0b0e14] border border-[#232d3f] rounded-lg px-2 py-1 text-xs text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Màu chữ:</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={clip.textColor || '#38bdf8'}
                    onChange={(e) => handleChange('textColor', e.target.value)}
                    className="w-7 h-7 bg-transparent border-0 rounded cursor-pointer shrink-0"
                  />
                  <span className="text-[10px] font-mono text-slate-400">{clip.textColor || '#38bdf8'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. GPU CUDA COLOR EQUALIZER & SHADERS (Video & Image) */}
        {(clip.type === 'video' || clip.type === 'image') && (
          <div className="bg-[#141926] p-3 rounded-xl border border-[#20293b] space-y-3 shadow-sm">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold pb-1 border-b border-[#20293b]">
              <Palette className="w-3.5 h-3.5" />
              <span>Chỉnh Màu GPU CUDA (Color EQ)</span>
            </div>

            {/* Brightness */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-300 mb-1">
                <span>Độ sáng (Brightness)</span>
                <span className="font-mono text-cyan-400">{clip.brightness || 0}</span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                value={clip.brightness || 0}
                onChange={(e) => handleChange('brightness', parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>

            {/* Contrast */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-300 mb-1">
                <span>Độ tương phản (Contrast)</span>
                <span className="font-mono text-cyan-400">{(clip.contrast || 1.0).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={clip.contrast || 1.0}
                onChange={(e) => handleChange('contrast', parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>

            {/* Saturation */}
            <div>
              <div className="flex justify-between text-[10px] text-slate-300 mb-1">
                <span>Độ bão hòa (Saturation)</span>
                <span className="font-mono text-cyan-400">{(clip.saturation || 1.0).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="2.5"
                step="0.05"
                value={clip.saturation || 1.0}
                onChange={(e) => handleChange('saturation', parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
              />
            </div>
          </div>
        )}

        {/* 5. AUDIO VOLUME & SPEED */}
        <div className="bg-[#141926] p-3 rounded-xl border border-[#20293b] space-y-3 shadow-sm">
          <div className="flex items-center gap-1.5 text-violet-400 font-bold pb-1 border-b border-[#20293b]">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Âm Lượng & Tốc Độ</span>
          </div>

          {/* Volume */}
          <div>
            <div className="flex justify-between text-[10px] text-slate-300 mb-1">
              <span>Âm lượng (Volume)</span>
              <span className="font-mono text-cyan-400">{Math.round((clip.volume || 1) * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={clip.volume || 1}
              onChange={(e) => handleChange('volume', parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
            />
          </div>

          {/* Speed */}
          <div>
            <div className="flex justify-between text-[10px] text-slate-300 mb-1">
              <span>Tốc độ phát (Speed)</span>
              <span className="font-mono text-cyan-400">{(clip.speed || 1.0).toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="4.0"
              step="0.1"
              value={clip.speed || 1.0}
              onChange={(e) => handleChange('speed', parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-[#1f2738] rounded-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
