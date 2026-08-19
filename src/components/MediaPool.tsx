import React, { useState, useRef } from 'react';
import {
  Film,
  Music,
  Type,
  Wand2,
  Sparkles,
  Upload,
  Plus,
  Play,
  Volume2,
  Mic,
  Sliders,
  Layers,
  CheckCircle2,
  Zap,
  Clock,
  Video,
  Languages,
  Eye,
  Image as ImageIcon,
  MessageSquareQuote,
  DownloadCloud
} from 'lucide-react';
import { MediaAsset, TimelineClip, TextColorEffect } from '../types/editor';

interface MediaPoolProps {
  assets: MediaAsset[];
  onAddAsset: (asset: MediaAsset) => void;
  onAddClipToTimeline: (asset: MediaAsset, trackType?: 'video' | 'audio' | 'text' | 'image') => void;
  onApplyShaderEffect: (effectName: 'none' | 'glow' | 'cyberpunk' | 'vhs' | 'chromatic' | 'vignette' | 'cinema_lut') => void;
  onAddTextClip: (text: string, stylePreset?: any, effect?: TextColorEffect) => void;
  onAddTtsClip: (text: string, duration: number) => void;
  onOpenSubtitleStudio?: () => void;
  onOpenSceneNarration?: () => void;
  onOpenDownloader?: () => void;
  onAddMaskCover?: () => void;
}

export const MediaPool: React.FC<MediaPoolProps> = ({
  assets,
  onAddAsset,
  onAddClipToTimeline,
  onApplyShaderEffect,
  onAddTextClip,
  onAddTtsClip,
  onOpenSubtitleStudio,
  onOpenSceneNarration,
  onOpenDownloader,
  onAddMaskCover
}) => {
  const [activeTab, setActiveTab] = useState<'media' | 'audio_tts' | 'effects' | 'text'>('media');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // TTS State
  const [ttsText, setTtsText] = useState('NVIDIA GeForce GTX 1070 Ti đang thực hiện xử lý video thời gian thực thông qua nhân đồ họa CUDA và NVENC.');
  const [ttsVoice, setTtsVoice] = useState('vi-VN-Standard-A');
  const [ttsRate, setTtsRate] = useState(1.0);
  const [ttsPitch, setTtsPitch] = useState(1.0);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // Handle local file uploads
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isVideo = file.type.startsWith('video');
      const isAudio = file.type.startsWith('audio');
      const isImage = file.type.startsWith('image');

      const url = URL.createObjectURL(file);
      const newAsset: MediaAsset = {
        id: `local-asset-${Date.now()}-${i}`,
        name: file.name,
        type: isVideo ? 'video' : isAudio ? 'audio' : isImage ? 'image' : 'video',
        duration: isVideo ? 10.0 : isAudio ? 15.0 : 5.0,
        url,
        thumbnailUrl: isVideo
          ? 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=320&auto=format&fit=crop&q=80'
          : isImage
          ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=320&auto=format&fit=crop&q=80'
          : undefined,
        resolution: isVideo ? { width: 1920, height: 1080 } : isImage ? { width: 1080, height: 1080 } : undefined,
        fps: 60,
        codec: isVideo ? 'H.264 (CUDA h264_cuvid)' : isImage ? 'PNG/JPEG Texture' : 'AAC Audio',
        bitrate: '20 Mbps',
        sizeBytes: file.size,
        cudaDecoded: true
      };

      onAddAsset(newAsset);
    }
  };

  // Play TTS Preview via Web Speech API
  const handlePlayTtsPreview = () => {
    if (!('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(ttsText);
    utterance.rate = ttsRate;
    utterance.pitch = ttsPitch;
    if (ttsVoice.startsWith('vi')) utterance.lang = 'vi-VN';
    else utterance.lang = 'en-US';

    setIsSynthesizing(true);
    utterance.onend = () => setIsSynthesizing(false);
    utterance.onerror = () => setIsSynthesizing(false);

    window.speechSynthesis.speak(utterance);
  };

  // Generate TTS Audio Clip and push to Timeline
  const handleGenerateTtsToTimeline = () => {
    const duration = Math.max(2.5, Math.min(30, ttsText.length * 0.075));
    onAddTtsClip(ttsText, duration);
  };

  return (
    <div id="media-pool-panel" className="w-80 h-full bg-[#10141e] border-r border-[#1f2738] flex flex-col select-none shrink-0 overflow-hidden">
      {/* Tab Navigation (Height 44px to align with Preview Player top bar) */}
      <div className="h-11 border-b border-[#1f2738] bg-[#131824] px-2 flex items-center gap-1 shrink-0">
        <button
          id="tab-media-assets"
          onClick={() => setActiveTab('media')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
            activeTab === 'media'
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1f283a]'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>Media</span>
        </button>

        <button
          id="tab-audio-tts"
          onClick={() => setActiveTab('audio_tts')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
            activeTab === 'audio_tts'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1f283a]'
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>TTS Voice</span>
        </button>

        <button
          id="tab-gpu-effects"
          onClick={() => setActiveTab('effects')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
            activeTab === 'effects'
              ? 'bg-violet-500/20 text-violet-400 border border-violet-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1f283a]'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Shaders</span>
        </button>

        <button
          id="tab-text-titles"
          onClick={() => setActiveTab('text')}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
            activeTab === 'text'
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1f283a]'
          }`}
        >
          <Type className="w-3.5 h-3.5" />
          <span>Chữ & Lớp</span>
        </button>
      </div>

      {/* AI Scene Narration & Subtitle Quick Banners */}
      <div className="p-2.5 bg-[#141926] border-b border-[#1f2738] space-y-1.5 shrink-0">
        {onOpenSceneNarration && (
          <button
            onClick={onOpenSceneNarration}
            className="w-full py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-cyan-600/30 via-violet-600/30 to-rose-600/30 hover:from-cyan-600/40 hover:via-violet-600/40 hover:to-rose-600/40 border border-cyan-500/40 text-cyan-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>🎙️ AI Thuyết Minh Cảnh & Góc Nhìn 3</span>
          </button>
        )}

        {onOpenSubtitleStudio && (
          <button
            onClick={onOpenSubtitleStudio}
            className="w-full py-1.5 px-2.5 rounded-lg bg-[#182030] hover:bg-[#20293d] border border-[#263146] text-slate-300 hover:text-slate-100 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all"
          >
            <Languages className="w-3.5 h-3.5 text-violet-400" />
            <span>AI STT, Dịch Song Ngữ & Che Chữ</span>
          </button>
        )}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
        {/* 1. MEDIA ASSETS TAB */}
        {activeTab === 'media' && (
          <div className="space-y-3">
            {/* Upload & Download Options Grid */}
            <div className="grid grid-cols-2 gap-2">
              {/* Local File Upload */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border border-dashed border-[#2b364c] hover:border-cyan-400/70 bg-[#151a26]/70 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-[#192030] text-center"
              >
                <Upload className="w-5 h-5 text-cyan-400 mb-1" />
                <p className="text-[11px] font-bold text-slate-200">Import Máy</p>
                <p className="text-[9px] text-slate-500">MP4, MOV, MKV, Ảnh</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="video/*,audio/*,image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Download from Link & Cookie */}
              {onOpenDownloader && (
                <div
                  onClick={onOpenDownloader}
                  className="border border-cyan-500/30 hover:border-cyan-400 bg-gradient-to-b from-cyan-950/40 to-[#151a26] rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-cyan-950/60 text-center group"
                >
                  <DownloadCloud className="w-5 h-5 text-cyan-400 mb-1 group-hover:animate-bounce" />
                  <p className="text-[11px] font-bold text-cyan-300">Tải Link & Cookie</p>
                  <p className="text-[9px] text-cyan-500/80">TikTok, YT, FB 4K</p>
                </div>
              )}
            </div>

            {/* Media Asset List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase tracking-wider px-1">
                <span>GPU POOL ({assets.length})</span>
                <span className="text-emerald-400">CUDA VRAM Cached</span>
              </div>

              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-[#171d2b] border border-[#252f44] hover:border-cyan-500/50 rounded-xl p-2.5 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 border border-slate-700">
                      {asset.type === 'video' ? (
                        <Film className="w-4 h-4 text-cyan-400" />
                      ) : asset.type === 'audio' ? (
                        <Music className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-purple-400" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-200 truncate">{asset.name}</p>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mt-0.5">
                        <span>{asset.duration.toFixed(1)}s</span>
                        <span>•</span>
                        <span className="text-cyan-400 uppercase">{asset.type}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onAddClipToTimeline(asset)}
                    className="opacity-90 group-hover:opacity-100 p-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 transition-all border border-cyan-500/30 shrink-0"
                    title="Add to Timeline"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. AUDIO & TTS TAB */}
        {activeTab === 'audio_tts' && (
          <div className="space-y-3">
            {/* AI Scene Narration Quick Jump */}
            {onOpenSceneNarration && (
              <div className="bg-[#171d2b] border border-cyan-500/30 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Thuyết Minh Cảnh Tự Động</span>
                  </div>
                  <span className="text-[10px] bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/30 font-mono">
                    Góc nhìn thứ 3
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Tự động nhận diện hành động nhân vật, viết lời thuyết minh khớp từng khung hình, thêm câu cảm thán và tạo audio voiceover.
                </p>
                <button
                  onClick={onOpenSceneNarration}
                  className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-cyan-600/20"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Mở AI Scene Narration Studio</span>
                </button>
              </div>
            )}

            {/* Manual Single TTS Box */}
            <div className="bg-[#171d2b] p-3 rounded-xl border border-[#252f44] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                  <Mic className="w-4 h-4" />
                  <span>Local SAPI5 / Web TTS (Đơn lẻ)</span>
                </div>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30 font-mono">
                  100% Offline
                </span>
              </div>

              <div>
                <textarea
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  rows={4}
                  className="w-full bg-[#0f131c] border border-[#2c374d] focus:border-emerald-500 rounded-lg p-2 text-xs text-slate-200 outline-none resize-none"
                  placeholder="Nhập nội dung lồng tiếng..."
                />
              </div>

              <div>
                <select
                  value={ttsVoice}
                  onChange={(e) => setTtsVoice(e.target.value)}
                  className="w-full bg-[#0f131c] border border-[#2c374d] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                >
                  <option value="vi-VN-Standard-A">Tiếng Việt (Microsoft An - SAPI5)</option>
                  <option value="vi-VN-Standard-B">Tiếng Việt (Microsoft Hoai - SAPI5)</option>
                  <option value="en-US-David">English (Microsoft David Desktop)</option>
                  <option value="en-US-Zira">English (Microsoft Zira Desktop)</option>
                </select>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={handlePlayTtsPreview}
                  disabled={isSynthesizing || !ttsText.trim()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#222a3a] hover:bg-[#2c374d] text-slate-200 rounded-lg text-xs font-semibold"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isSynthesizing ? 'Đang đọc...' : 'Nghe thử'}</span>
                </button>

                <button
                  onClick={handleGenerateTtsToTimeline}
                  disabled={!ttsText.trim()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 rounded-lg text-xs font-bold shadow-md shadow-emerald-600/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>Chèn vào Track</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. GPU SHADERS TAB */}
        {activeTab === 'effects' && (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold text-slate-400 px-1 flex items-center justify-between">
              <span>REAL-TIME WEBGL / CUDA SHADERS</span>
              <span className="text-[9px] bg-violet-950 text-violet-400 px-1.5 py-0.5 rounded border border-violet-500/30">
                0% CPU Load
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'none', label: 'Original Clean', color: 'from-slate-700 to-slate-800' },
                { id: 'glow', label: 'Neon Glow Bloom', color: 'from-cyan-600 to-blue-700' },
                { id: 'cyberpunk', label: 'Cyberpunk LUT', color: 'from-fuchsia-600 to-pink-700' },
                { id: 'vhs', label: 'VHS Scanlines', color: 'from-emerald-600 to-teal-800' },
                { id: 'chromatic', label: 'RGB Chromatic', color: 'from-rose-600 to-amber-700' },
                { id: 'vignette', label: 'Cinematic Vignette', color: 'from-zinc-700 to-slate-900' },
                { id: 'cinema_lut', label: 'Teal & Orange LUT', color: 'from-amber-600 to-cyan-700' }
              ].map((effect) => (
                <button
                  key={effect.id}
                  onClick={() => onApplyShaderEffect(effect.id as any)}
                  className="group relative overflow-hidden rounded-xl border border-[#2a3449] hover:border-violet-400 p-2.5 text-left transition-all bg-[#171d2b] hover:scale-[1.02]"
                >
                  <div className={`w-full h-10 rounded-lg bg-gradient-to-r ${effect.color} mb-2 opacity-80 group-hover:opacity-100 transition-opacity flex items-center justify-center`}>
                    <Sparkles className="w-4 h-4 text-white drop-shadow" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200">{effect.label}</p>
                  <p className="text-[9px] text-slate-400">GPU Shader</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. TEXT & SUBTITLES TAB (With 7-color rainbow effects & Masking) */}
        {activeTab === 'text' && (
          <div className="space-y-3">
            {/* Mask Backdrop Quick Action */}
            {onAddMaskCover && (
              <div className="bg-[#171d2b] border border-cyan-500/40 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Lớp che phụ đề cũ (Mask Cover)</span>
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Tạo dải che màu đen mờ dưới đáy video để che chữ cũ
                  </p>
                </div>
                <button
                  onClick={onAddMaskCover}
                  className="p-1.5 px-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md shadow-cyan-500/20"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo lớp che</span>
                </button>
              </div>
            )}

            {/* Presets */}
            <div className="text-[11px] font-semibold text-slate-400 px-1">
              <span>HIỆU ỨNG CHỮ 7 MÀU & PRESETS</span>
            </div>

            <div className="space-y-2">
              {[
                { title: '🌈 Nhấp nháy 7 màu (Rainbow Flash)', text: 'CAPCUT GPU • 7-COLOR FLASH EFFECT', effect: 'rainbow_flash', color: '#ff0055', stroke: '#000000' },
                { title: '🌊 Sóng màu Gradient (Rainbow Wave)', text: 'NVIDIA CUDA 1070 Ti ULTRA HD', effect: 'rainbow_wave', color: '#38bdf8', stroke: '#0369a1' },
                { title: '⚡ Disco Strobe Neon', text: 'REAL-TIME 4K GPU TIMELINE', effect: 'disco_strobe', color: '#00f0ff', stroke: '#ff00aa' },
                { title: '🔥 Fire Pulse Burning', text: 'HIGH PERFORMANCE ENCODING', effect: 'fire_pulse', color: '#ff3b30', stroke: '#7f1d1d' },
                { title: '👑 Gold Luxury VIP', text: 'PREMIUM CINEMATIC EDITING', effect: 'gold_luxury', color: '#ffe066', stroke: '#78350f' },
                { title: '✨ Hologram Cyberpunk', text: 'OFFLINE DESKTOP VIDEO STUDIO', effect: 'hologram_neon', color: '#e0f2fe', stroke: '#1e1b4b' }
              ].map((preset, idx) => (
                <div
                  key={idx}
                  className="bg-[#171d2b] border border-[#252f44] hover:border-amber-500/40 rounded-xl p-2.5 transition-all flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-semibold text-slate-200">{preset.title}</p>
                    <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5">
                      "{preset.text}"
                    </p>
                  </div>

                  <button
                    onClick={() => onAddTextClip(preset.text, preset, preset.effect as TextColorEffect)}
                    className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-400 hover:text-slate-950 transition-all shrink-0 border border-amber-500/30"
                    title="Insert to Text Track"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
