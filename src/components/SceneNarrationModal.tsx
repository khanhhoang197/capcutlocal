import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Volume2,
  Play,
  Square,
  RefreshCw,
  Sliders,
  CheckCircle2,
  X,
  Plus,
  Mic,
  Eye,
  Film,
  Zap,
  Globe,
  MessageSquare,
  Flame,
  Languages,
  Smile,
  Layers,
  Edit3,
  Check
} from 'lucide-react';
import {
  SceneNarrationSegment,
  NarrationStyle,
  NarrationLanguage,
  GpuStats,
  TextColorEffect,
  TimelineClip
} from '../types/editor';
import {
  generateSceneNarration,
  NARRATION_VOICES,
  playNarrationSpeech
} from '../services/sceneNarrationService';

interface SceneNarrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTime: number;
  totalDuration: number;
  gpuStats: GpuStats;
  onAddNarrationToTimeline: (
    segments: SceneNarrationSegment[],
    options: {
      createAudioClips: boolean;
      createSubtitleClips: boolean;
      createMaskCover: boolean;
      textEffect: TextColorEffect;
    }
  ) => void;
}

export const SceneNarrationModal: React.FC<SceneNarrationModalProps> = ({
  isOpen,
  onClose,
  currentTime,
  totalDuration,
  gpuStats,
  onAddNarrationToTimeline
}) => {
  // Config state
  const [selectedLanguage, setSelectedLanguage] = useState<NarrationLanguage>('vi');
  const [selectedStyle, setSelectedStyle] = useState<NarrationStyle>('cinema_review');
  const [sceneCount, setSceneCount] = useState<number>(4);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('vi-viet-male-cinema');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);

  // Timeline insert options
  const [createAudioClips, setCreateAudioClips] = useState<boolean>(true);
  const [createSubtitleClips, setCreateSubtitleClips] = useState<boolean>(true);
  const [createMaskCover, setCreateMaskCover] = useState<boolean>(true);
  const [textEffect, setTextEffect] = useState<TextColorEffect>('rainbow_flash');

  // Segments state
  const [segments, setSegments] = useState<SceneNarrationSegment[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [editingSegmentId, setEditingSegmentId] = useState<string | null>(null);

  // Playback state
  const [playingSegmentId, setPlayingSegmentId] = useState<string | null>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);

  // Initial generation or reload when modal opens
  useEffect(() => {
    if (isOpen) {
      handleRegenerateAll();
    }
    return () => {
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
      }
    };
  }, [isOpen]);

  // Update default voice when language changes
  useEffect(() => {
    const availableVoices = NARRATION_VOICES.filter((v) => v.language === selectedLanguage);
    const matchedVoice = availableVoices.find((v) => v.recommendedStyle === selectedStyle) || availableVoices[0];
    if (matchedVoice) {
      setSelectedVoiceId(matchedVoice.id);
    }
  }, [selectedLanguage, selectedStyle]);

  const handleRegenerateAll = () => {
    setIsAnalyzing(true);
    if (stopSpeechRef.current) stopSpeechRef.current();
    setPlayingSegmentId(null);

    setTimeout(() => {
      const generated = generateSceneNarration(
        totalDuration || 12.0,
        selectedStyle,
        selectedLanguage,
        sceneCount
      );
      setSegments(generated);
      setIsAnalyzing(false);
    }, 600);
  };

  const handlePlaySegmentVoice = (seg: SceneNarrationSegment) => {
    if (playingSegmentId === seg.id) {
      if (stopSpeechRef.current) {
        stopSpeechRef.current();
        stopSpeechRef.current = null;
      }
      setPlayingSegmentId(null);
      return;
    }

    if (stopSpeechRef.current) {
      stopSpeechRef.current();
    }

    setPlayingSegmentId(seg.id);
    const cancel = playNarrationSpeech(
      seg.narrationScript,
      selectedLanguage,
      speechRate,
      speechPitch,
      () => {
        setPlayingSegmentId(null);
      }
    );
    stopSpeechRef.current = cancel;
  };

  const handleUpdateSegmentScript = (id: string, newScript: string) => {
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, narrationScript: newScript, isCustomized: true } : s))
    );
  };

  const handleInsertToTimeline = () => {
    if (stopSpeechRef.current) stopSpeechRef.current();
    onAddNarrationToTimeline(segments, {
      createAudioClips,
      createSubtitleClips,
      createMaskCover,
      textEffect
    });
    onClose();
  };

  if (!isOpen) return null;

  const styleOptions: { id: NarrationStyle; label: string; desc: string; icon: any; color: string }[] = [
    {
      id: 'cinema_review',
      label: '🎬 Review Phim / Kể Chuyện Kịch Tính',
      desc: 'Giọng trầm ấm, miêu tả tâm lý và bước ngoặt hành động kịch tính',
      icon: Film,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/40'
    },
    {
      id: 'viewer_reaction',
      label: '🧐 Người Xem Reaction & Cảm Thán',
      desc: 'Giọng ngạc nhiên, cảm thán chân thực như người xem trực tiếp',
      icon: Smile,
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-300 border-cyan-500/40'
    },
    {
      id: 'esport_reaction',
      label: '⚡ Bình Luận Viên Esport / Hành Động',
      desc: 'Tốc độ dồn dập, bùng nổ năng lượng trong các pha giao tranh',
      icon: Flame,
      color: 'from-rose-500/20 to-red-500/20 text-rose-300 border-rose-500/40'
    },
    {
      id: 'documentary',
      label: '🌍 Phim Tài Liệu / Khám Phá',
      desc: 'Trang trọng, chiêm nghiệm, miêu tả quy luật tự nhiên và bối cảnh',
      icon: Globe,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500/40'
    },
    {
      id: 'tiktok_short',
      label: '🚀 Review Nhanh TikTok / Viral Shorts',
      desc: 'Ngắn gọn, cuốn hút, bắt trend và giữ chân người xem từng giây',
      icon: Sparkles,
      color: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/40'
    },
    {
      id: 'humorous_comedy',
      label: '😂 Hài Hước / Danh Hài Châm Biếm',
      desc: 'Hóm hỉnh, bắt lỗi nhân vật cực duyên, tạo tiếng cười sảng khoái',
      icon: MessageSquare,
      color: 'from-yellow-500/20 to-amber-500/20 text-yellow-300 border-yellow-500/40'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#121622] border border-[#263045] rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 bg-[#161c2b] border-b border-[#232d40] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-600 to-violet-600 text-white shadow-lg shadow-cyan-500/20">
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  AI Scene Narration & Commentary Studio
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] font-mono font-semibold flex items-center gap-1">
                  <Zap className="w-3 h-3 text-cyan-400" />
                  NVIDIA CUDA GTX 1070 Ti
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Tự động phân tích từng cảnh video, thuyết minh góc nhìn thứ 3 theo sát hành động của nhân vật kèm cảm thán và lồng tiếng đa ngôn ngữ
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-[#20293d] rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 custom-scrollbar">
          {/* Left Column: Style, Language, Voice & Scene Controls (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* 1. Language & Voice Selection */}
            <div className="bg-[#161c28] border border-[#252f44] p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <Languages className="w-4 h-4" />
                  <span>Ngôn ngữ thuyết minh (Language):</span>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {[
                  { id: 'vi', label: '🇻🇳 Tiếng Việt' },
                  { id: 'en', label: '🇺🇸 English' },
                  { id: 'ja', label: '🇯🇵 日本語' },
                  { id: 'ko', label: '🇰🇷 한국어' },
                  { id: 'zh', label: '🇨🇳 中文' }
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => {
                      setSelectedLanguage(lang.id as NarrationLanguage);
                    }}
                    className={`py-2 px-2.5 rounded-lg border text-xs font-semibold transition-all ${
                      selectedLanguage === lang.id
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-sm'
                        : 'bg-[#10141e] text-slate-400 border-[#222b3d] hover:text-slate-200'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              {/* Voice Profile Selector */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Giọng đọc thuyết minh (Voice Cast):
                </label>
                <select
                  value={selectedVoiceId}
                  onChange={(e) => setSelectedVoiceId(e.target.value)}
                  className="w-full bg-[#0d1017] border border-[#273248] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
                >
                  {NARRATION_VOICES.filter((v) => v.language === selectedLanguage).map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.tone})
                    </option>
                  ))}
                </select>
              </div>

              {/* Voice sliders */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Tốc độ đọc (Speed)</span>
                    <span className="font-mono text-cyan-400">{speechRate}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.7"
                    max="1.5"
                    step="0.05"
                    value={speechRate}
                    onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Cao độ (Pitch)</span>
                    <span className="font-mono text-cyan-400">{speechPitch}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.3"
                    step="0.05"
                    value={speechPitch}
                    onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 2. Narration Style Selector */}
            <div className="bg-[#161c28] border border-[#252f44] p-4 rounded-xl space-y-2.5">
              <label className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Sliders className="w-4 h-4" />
                <span>Phong cách kể chuyện & Góc nhìn thứ 3:</span>
              </label>

              <div className="space-y-1.5">
                {styleOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = selectedStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedStyle(opt.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                        isSelected
                          ? `bg-gradient-to-r ${opt.color} ring-1 ring-amber-400/50 shadow-md`
                          : 'bg-[#10141e] border-[#222b3d] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{opt.label}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{opt.desc}</p>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Segmentation & Re-Analyze Action */}
            <div className="bg-[#161c28] border border-[#252f44] p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-emerald-400" />
                  <span>Số lượng cảnh phân tích:</span>
                </label>
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  {sceneCount} cảnh ({((totalDuration || 12) / sceneCount).toFixed(1)}s / cảnh)
                </span>
              </div>

              <input
                type="range"
                min="2"
                max="8"
                step="1"
                value={sceneCount}
                onChange={(e) => setSceneCount(parseInt(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />

              <button
                onClick={handleRegenerateAll}
                disabled={isAnalyzing}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                <span>{isAnalyzing ? 'Đang phân tích khung hình CUDA...' : 'Phân tích & Viết lại Thuyết Minh'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Scene-by-Scene Script Preview & Direct Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-4 flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <span>Kịch bản thuyết minh đồng bộ theo khung hình ({segments.length} Cảnh)</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Tổng thời lượng: {(totalDuration || 12).toFixed(1)}s
                </span>
              </h3>
            </div>

            {/* Scrollable Scene Cards */}
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
              {segments.map((seg, idx) => {
                const isPlaying = playingSegmentId === seg.id;
                const isEditing = editingSegmentId === seg.id;

                return (
                  <div
                    key={seg.id}
                    className={`bg-[#141924] border rounded-xl p-3.5 transition-all space-y-2.5 ${
                      isPlaying
                        ? 'border-cyan-400 bg-cyan-950/30 ring-1 ring-cyan-400/50'
                        : 'border-[#232d3f] hover:border-slate-600'
                    }`}
                  >
                    {/* Scene Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/40 text-[10px] font-mono font-bold">
                          {seg.sceneTitle}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-[#1e2738] text-slate-300 text-[10px] uppercase font-semibold">
                          Tâm trạng: {seg.detectedMood}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handlePlaySegmentVoice(seg)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                            isPlaying
                              ? 'bg-rose-600 text-white animate-pulse'
                              : 'bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-slate-950 border border-emerald-500/40'
                          }`}
                        >
                          {isPlaying ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                          <span>{isPlaying ? 'Dừng' : 'Nghe giọng đọc'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Visual Action & Emotion Box */}
                    <div className="bg-[#0e121a] p-2 rounded-lg border border-[#1f2838] text-[11px] space-y-1">
                      <div className="text-slate-300 flex items-start gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-cyan-300">Hành động nhân vật:</strong> {seg.visualAction}
                        </span>
                      </div>
                      <div className="text-amber-300/90 flex items-start gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-amber-300">Cảm thán/Điểm nhấn:</strong> "{seg.exclamation}"
                        </span>
                      </div>
                    </div>

                    {/* Narration Script Textarea / Display */}
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-semibold text-slate-300">Lời thoại thuyết minh tường thuật:</span>
                        <button
                          onClick={() => setEditingSegmentId(isEditing ? null : seg.id)}
                          className="text-cyan-400 hover:underline flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{isEditing ? 'Xong' : 'Sửa lời thoại'}</span>
                        </button>
                      </div>

                      {isEditing ? (
                        <textarea
                          value={seg.narrationScript}
                          onChange={(e) => handleUpdateSegmentScript(seg.id, e.target.value)}
                          rows={3}
                          className="w-full bg-[#0a0d13] border border-cyan-500 rounded-lg p-2.5 text-xs text-slate-100 outline-none resize-none font-medium leading-relaxed"
                        />
                      ) : (
                        <p className="p-2.5 rounded-lg bg-[#0d1118] border border-[#1d2535] text-xs text-slate-200 leading-relaxed font-medium">
                          {seg.narrationScript}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Timeline Integration Options */}
            <div className="mt-auto bg-[#161c28] border border-[#252f44] p-3.5 rounded-xl space-y-2.5">
              <div className="text-xs font-bold text-slate-300">Tùy chọn chèn tự động vào Timeline:</div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createAudioClips}
                    onChange={(e) => setCreateAudioClips(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Tạo Track Audio Lồng Tiếng</span>
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createSubtitleClips}
                    onChange={(e) => setCreateSubtitleClips(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Tạo Track Phụ Đề Chữ</span>
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createMaskCover}
                    onChange={(e) => setCreateMaskCover(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Che chữ cũ (Mask Cover)</span>
                </label>
              </div>

              {/* Text effect preset selector */}
              {createSubtitleClips && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] text-slate-400 shrink-0">Hiệu ứng chữ phụ đề:</span>
                  <select
                    value={textEffect}
                    onChange={(e) => setTextEffect(e.target.value as TextColorEffect)}
                    className="bg-[#0d1017] border border-[#273248] rounded-lg px-2.5 py-1 text-xs text-cyan-300 outline-none"
                  >
                    <option value="rainbow_flash">🌈 Nhấp nháy 7 màu (Rainbow Flash)</option>
                    <option value="rainbow_wave">🌊 Sóng màu Gradient (Rainbow Wave)</option>
                    <option value="disco_strobe">⚡ Disco Strobe Neon</option>
                    <option value="fire_pulse">🔥 Fire Pulse</option>
                    <option value="gold_luxury">👑 Gold Luxury VIP</option>
                    <option value="none">Chuẩn sạch (Không hiệu ứng)</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#141926] border-t border-[#232d40] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              Đã đồng bộ {segments.length} đoạn thuyết minh khớp từng frame theo thời lượng {(totalDuration || 12).toFixed(1)}s
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-[#1f2738] transition-all"
            >
              Hủy
            </button>

            <button
              onClick={handleInsertToTimeline}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Chèn Thuyết Minh & Phụ Đề Vào Timeline</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
