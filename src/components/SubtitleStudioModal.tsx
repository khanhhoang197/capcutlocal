import React, { useState } from 'react';
import {
  Mic,
  Languages,
  Layers,
  Sparkles,
  Check,
  Play,
  Copy,
  Plus,
  RefreshCw,
  Eye,
  Sliders,
  Type,
  FileText,
  X
} from 'lucide-react';
import { TimelineClip, SubtitleSegment, TextColorEffect } from '../types/editor';

interface SubtitleStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSubtitlesToTimeline: (
    subtitles: { text: string; startTime: number; duration: number; textEffect?: TextColorEffect }[],
    createMaskCover: boolean
  ) => void;
  onAddMaskOverlay: (maskConfig: {
    positionY: number;
    maskOpacity: number;
    maskBlur: number;
    maskWidth: number;
    maskHeight: number;
    maskColor: string;
  }) => void;
  currentTime: number;
  totalDuration: number;
}

export const SubtitleStudioModal: React.FC<SubtitleStudioModalProps> = ({
  isOpen,
  onClose,
  onAddSubtitlesToTimeline,
  onAddMaskOverlay,
  currentTime,
  totalDuration
}) => {
  const [activeTab, setActiveTab] = useState<'stt' | 'translate' | 'mask'>('stt');
  const [isProcessingStt, setIsProcessingStt] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [sourceLang, setSourceLang] = useState<'en' | 'vi' | 'auto'>('auto');
  const [targetLang, setTargetLang] = useState<'vi' | 'en' | 'bilingual'>('vi');
  const [selectedEffect, setSelectedEffect] = useState<TextColorEffect>('rainbow_flash');
  const [autoMaskCover, setAutoMaskCover] = useState(true);

  // Masking state
  const [maskPositionY, setMaskPositionY] = useState(72); // bottom area %
  const [maskOpacity, setMaskOpacity] = useState(0.85);
  const [maskBlur, setMaskBlur] = useState(4);
  const [maskWidth, setMaskWidth] = useState(85);
  const [maskHeight, setMaskHeight] = useState(14);
  const [maskColor, setMaskColor] = useState('#000000');

  // Sample AI-generated STT / Translation segments
  const [segments, setSegments] = useState<SubtitleSegment[]>([
    {
      id: 'sub-1',
      startTime: 0.5,
      endTime: 3.8,
      textEn: 'Welcome to GPU-accelerated local video editing with NVIDIA CUDA.',
      textVi: 'Chào mừng bạn đến với trình chỉnh sửa video cục bộ tăng tốc GPU NVIDIA CUDA.'
    },
    {
      id: 'sub-2',
      startTime: 4.2,
      endTime: 8.5,
      textEn: 'Real-time 4K preview powered by WebGL 2.0 and NVENC hardware encoder.',
      textVi: 'Xem trước 4K thời gian thực qua WebGL 2.0 và bộ mã hóa phần cứng NVENC.'
    },
    {
      id: 'sub-3',
      startTime: 9.0,
      endTime: 14.2,
      textEn: 'Zero-latency AI voice synthesis and seamless multi-track timeline editing.',
      textVi: 'Tổng hợp giọng nói AI không độ trễ và chỉnh sửa timeline đa track mượt mà.'
    }
  ]);

  if (!isOpen) return null;

  // Simulate Speech-to-Text Generation
  const handleRunStt = () => {
    setIsProcessingStt(true);
    setTimeout(() => {
      setIsProcessingStt(false);
    }, 1200);
  };

  // Simulate AI Translation
  const handleRunTranslate = () => {
    setIsTranslating(true);
    setTimeout(() => {
      setIsTranslating(false);
    }, 1000);
  };

  // Insert generated subtitles to timeline
  const handleApplyToTimeline = () => {
    const list = segments.map((seg) => {
      let text = seg.textVi;
      if (targetLang === 'en') text = seg.textEn;
      else if (targetLang === 'bilingual') text = `${seg.textEn}\n${seg.textVi}`;

      return {
        text,
        startTime: seg.startTime,
        duration: Math.max(1.5, seg.endTime - seg.startTime),
        textEffect: selectedEffect
      };
    });

    onAddSubtitlesToTimeline(list, autoMaskCover);
    onClose();
  };

  // Create standalone mask overlay
  const handleApplyMaskOnly = () => {
    onAddMaskOverlay({
      positionY: maskPositionY,
      maskOpacity,
      maskBlur,
      maskWidth,
      maskHeight,
      maskColor
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#121622] border border-[#273248] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-4 bg-[#141926] border-b border-[#232936] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>AI Subtitle Studio, STT & Masking Cover</span>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full font-mono font-bold">
                  CUDA v12.4
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Nhận dạng giọng nói (STT), dịch thuật song ngữ và tạo lớp phủ che phụ đề video cũ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#232936] bg-[#0e121a] px-4 pt-2 gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('stt')}
            className={`pb-2.5 px-3 flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'stt'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Speech-to-Text (STT)</span>
          </button>

          <button
            onClick={() => setActiveTab('translate')}
            className={`pb-2.5 px-3 flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'translate'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>Dịch thuật Phụ đề</span>
          </button>

          <button
            onClick={() => setActiveTab('mask')}
            className={`pb-2.5 px-3 flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'mask'
                ? 'border-cyan-400 text-cyan-300 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Lớp phủ che chữ cũ (Mask Opacity)</span>
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-4">
          {/* TAB 1: Speech-to-Text */}
          {activeTab === 'stt' && (
            <div className="space-y-4">
              <div className="bg-[#161c28] border border-[#232936] rounded-xl p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Tự động nhận dạng âm thanh video</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Quét âm thanh từ các video clip trên timeline để trích xuất văn bản có timestamp
                  </p>
                </div>
                <button
                  onClick={handleRunStt}
                  disabled={isProcessingStt}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isProcessingStt ? 'animate-spin' : ''}`} />
                  <span>{isProcessingStt ? 'Đang trích xuất...' : 'Chạy AI STT'}</span>
                </button>
              </div>

              {/* Subtitle List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase">
                  <span>Danh sách phụ đề nhận diện ({segments.length} đoạn)</span>
                  <span>Thời gian (In - Out)</span>
                </div>

                <div className="space-y-2">
                  {segments.map((seg, idx) => (
                    <div
                      key={seg.id}
                      className="bg-[#141926] border border-[#232936] rounded-xl p-3 flex items-start justify-between gap-3 hover:border-cyan-500/40 transition-colors"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-400 px-1.5 py-0.5 rounded">
                            #{idx + 1}
                          </span>
                          <span className="text-xs font-medium text-slate-200">{seg.textVi}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 italic">{seg.textEn}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-mono text-cyan-400 font-semibold">
                          {seg.startTime.toFixed(1)}s - {seg.endTime.toFixed(1)}s
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Translation */}
          {activeTab === 'translate' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Source Lang */}
                <div className="bg-[#161c28] border border-[#232936] rounded-xl p-3">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                    Ngôn ngữ gốc của Video:
                  </label>
                  <select
                    value={sourceLang}
                    onChange={(e: any) => setSourceLang(e.target.value)}
                    className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                  >
                    <option value="auto">Tự động phát hiện (Auto Detect)</option>
                    <option value="en">Tiếng Anh (English)</option>
                    <option value="vi">Tiếng Việt (Vietnamese)</option>
                  </select>
                </div>

                {/* Target Lang */}
                <div className="bg-[#161c28] border border-[#232936] rounded-xl p-3">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                    Dịch sang ngôn ngữ:
                  </label>
                  <select
                    value={targetLang}
                    onChange={(e: any) => setTargetLang(e.target.value)}
                    className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                  >
                    <option value="vi">🇻🇳 Tiếng Việt (Vietnamese Only)</option>
                    <option value="en">🇺🇸 Tiếng Anh (English Only)</option>
                    <option value="bilingual">🌐 Song ngữ (Bilingual EN - VI)</option>
                  </select>
                </div>
              </div>

              {/* Text Animation Effect Picker */}
              <div className="bg-[#161c28] border border-[#232936] rounded-xl p-3 space-y-2">
                <label className="block text-[11px] font-semibold text-slate-300">
                  Hiệu ứng màu sắc chữ / Nhấp nháy 7 màu (Color Animation Effects):
                </label>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {[
                    { id: 'rainbow_flash', label: '🌈 Nhấp nháy 7 màu (Rainbow)', class: 'text-effect-rainbow-flash' },
                    { id: 'rainbow_wave', label: '🌊 Sóng màu Gradient', class: 'text-effect-rainbow-wave' },
                    { id: 'disco_strobe', label: '⚡ Disco Strobe', class: 'text-effect-disco-strobe' },
                    { id: 'cyberpunk_glow', label: '🔮 Cyberpunk Glow', class: 'text-effect-cyberpunk-glow' },
                    { id: 'fire_pulse', label: '🔥 Fire Pulse', class: 'text-effect-fire-pulse' },
                    { id: 'gold_luxury', label: '👑 Gold Luxury', class: 'text-effect-gold-luxury' },
                    { id: 'hologram_neon', label: '✨ Hologram Neon', class: 'text-effect-hologram-neon' },
                    { id: 'none', label: 'Màu chuẩn Cyan', class: 'text-cyan-400' }
                  ].map((eff) => (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => setSelectedEffect(eff.id as TextColorEffect)}
                      className={`p-2 rounded-lg border text-center transition-all ${
                        selectedEffect === eff.id
                          ? 'border-cyan-400 bg-cyan-950/40 ring-1 ring-cyan-400 font-bold'
                          : 'border-[#273248] bg-[#0d1017] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span className={`block font-semibold truncate ${eff.class}`}>{eff.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Mask Option */}
              <label className="flex items-center gap-2 p-3 bg-[#141926] border border-[#232936] rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoMaskCover}
                  onChange={(e) => setAutoMaskCover(e.target.checked)}
                  className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-200">
                    Tự động tạo Lớp che phủ (Mask Backdrop) che phụ đề video gốc cũ
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Tạo dải che màu đen mờ (Opacity 85%) dưới chân video để che chữ cũ trước khi hiển thị chữ mới
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* TAB 3: Masking Cover Layer */}
          {activeTab === 'mask' && (
            <div className="space-y-4">
              <div className="bg-[#161c28] border border-[#232936] rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>Tùy chỉnh Dải che chữ phụ đề cũ (Mask Backdrop Overlay)</span>
                  </h4>
                  <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">
                    Position Y: {maskPositionY}%
                  </span>
                </div>

                {/* Mask Position Y */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span>Vị trí theo chiều dọc (Position Y)</span>
                    <span className="font-mono text-cyan-400">{maskPositionY}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="95"
                    value={maskPositionY}
                    onChange={(e) => setMaskPositionY(parseInt(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                {/* Opacity */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span>Độ che phủ mờ (Opacity)</span>
                    <span className="font-mono text-cyan-400">{Math.round(maskOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={maskOpacity}
                    onChange={(e) => setMaskOpacity(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                {/* Width & Height */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-300">
                      <span>Chiều rộng (Width)</span>
                      <span className="font-mono text-cyan-400">{maskWidth}%</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={maskWidth}
                      onChange={(e) => setMaskWidth(parseInt(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-300">
                      <span>Chiều cao (Height)</span>
                      <span className="font-mono text-cyan-400">{maskHeight}%</span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="40"
                      value={maskHeight}
                      onChange={(e) => setMaskHeight(parseInt(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Mask Color */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-300">Màu lớp che phủ:</span>
                  <div className="flex items-center gap-2">
                    {['#000000', '#0f172a', '#1e293b', '#18181b', '#030712'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setMaskColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full border border-slate-700 transition-transform ${
                          maskColor === c ? 'scale-125 ring-2 ring-cyan-400' : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyMaskOnly}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tạo riêng Lớp che phủ vào Timeline</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#141926] border-t border-[#232936] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Đóng
          </button>

          <button
            type="button"
            onClick={handleApplyToTimeline}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-bold flex items-center gap-2 shadow-xl shadow-cyan-500/25"
          >
            <Check className="w-4 h-4" />
            <span>Áp dụng tất cả Phụ đề & Lớp che vào Timeline</span>
          </button>
        </div>
      </div>
    </div>
  );
};
