import React, { useState } from 'react';
import {
  X,
  Share2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Zap,
  Globe,
  Lock,
  Eye,
  Sliders,
  Send,
  Calendar,
  Layers,
  Smartphone,
  Monitor,
  Download,
  Film,
  MessageSquare,
  Music,
  Tv,
  Check,
  RefreshCw
} from 'lucide-react';
import { TimelineClip, TimelineTrack, GpuStats } from '../types/editor';

interface SocialPublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  clips: TimelineClip[];
  tracks: TimelineTrack[];
  gpuStats: GpuStats;
}

type PlatformKey = 'facebook' | 'youtube' | 'tiktok';

interface PlatformConfig {
  enabled: boolean;
  targetFormat: '9:16' | '16:9' | '1:1';
  title: string;
  caption: string;
  hashtags: string[];
  privacy: 'public' | 'unlisted' | 'private';
  scheduleEnabled: boolean;
  scheduleTime: string;
  category?: string;
  allowDuet?: boolean;
  allowStitch?: boolean;
  allowComments?: boolean;
  accountName: string;
  status: 'idle' | 'rendering' | 'uploading' | 'published' | 'scheduled';
  progress: number;
}

export const SocialPublishModal: React.FC<SocialPublishModalProps> = ({
  isOpen,
  onClose,
  clips,
  tracks,
  gpuStats
}) => {
  const [activePlatformTab, setActivePlatformTab] = useState<PlatformKey>('tiktok');
  const [previewAspect, setPreviewAspect] = useState<'9:16' | '16:9'>('9:16');
  const [smartBackground, setSmartBackground] = useState<'blur_mirror' | 'black_bars' | 'smart_crop'>('blur_mirror');

  // Multi-Platform Publishing Configurations
  const [platformConfigs, setPlatformConfigs] = useState<{ [key in PlatformKey]: PlatformConfig }>({
    tiktok: {
      enabled: true,
      targetFormat: '9:16',
      title: 'Action Review & Cinematic Clips #Shorts',
      caption: 'Phân tích cảnh quay cực mãn nhãn cùng NVIDIA CUDA và AI lồng tiếng tiếng Việt cực cuốn! #viral #review #capcut #ai #xuhuong',
      hashtags: ['#viral', '#review', '#capcut', '#ai', '#xuhuong', '#trending'],
      privacy: 'public',
      scheduleEnabled: false,
      scheduleTime: '19:00',
      allowDuet: true,
      allowStitch: true,
      allowComments: true,
      accountName: '@CapCut_CUDA_Creator',
      status: 'idle',
      progress: 0
    },
    facebook: {
      enabled: true,
      targetFormat: '9:16',
      title: 'Review Phim & Thuyết Minh Hành Động AI',
      caption: 'Khoảnh khắc bất ngờ được tường thuật lại đầy cảm xúc! Đừng quên theo dõi Fanpage để đón xem tập tiếp theo nhé. #Reels #ReviewPhim #Trending',
      hashtags: ['#Reels', '#ReviewPhim', '#Trending', '#VideoViral'],
      privacy: 'public',
      scheduleEnabled: true,
      scheduleTime: '19:30',
      accountName: 'Page: AI Studio Vietnam (125K Followers)',
      status: 'idle',
      progress: 0
    },
    youtube: {
      enabled: true,
      targetFormat: '16:9',
      title: 'Tường Thuật Hành Động 4K Siêu Nét - NVIDIA GTX 1070 Ti NVENC Render',
      caption: 'Trải nghiệm video độ phân giải cao được biên tập và xuất bằng công nghệ tăng tốc phần cứng GPU NVIDIA CUDA. Đăng ký kênh để nhận thông báo video mới nhất!',
      hashtags: ['#YouTube4K', '#NVENC', '#VideoEditing', '#CinemaReview'],
      privacy: 'public',
      scheduleEnabled: false,
      scheduleTime: '20:00',
      category: 'Entertainment',
      accountName: 'Studio Official Channel (45K Subs)',
      status: 'idle',
      progress: 0
    }
  });

  const [isPublishingAll, setIsPublishingAll] = useState(false);
  const [publishCompleteAll, setPublishCompleteAll] = useState(false);

  // Update specific platform config
  const updateConfig = (platform: PlatformKey, updates: Partial<PlatformConfig>) => {
    setPlatformConfigs((prev) => ({
      ...prev,
      [platform]: { ...prev[platform], ...updates }
    }));
  };

  // Trigger Automated NVENC Render & Multi-Platform Upload
  const handlePublishAll = () => {
    setIsPublishingAll(true);
    setPublishCompleteAll(false);

    // Set enabled platforms to 'rendering'
    const updated = { ...platformConfigs };
    (Object.keys(updated) as PlatformKey[]).forEach((key) => {
      if (updated[key].enabled) {
        updated[key].status = 'rendering';
        updated[key].progress = 10;
      }
    });
    setPlatformConfigs({ ...updated });

    // Step 1: NVENC Rendering Progress
    setTimeout(() => {
      const step1 = { ...platformConfigs };
      (Object.keys(step1) as PlatformKey[]).forEach((key) => {
        if (step1[key].enabled) {
          step1[key].status = 'uploading';
          step1[key].progress = 55;
        }
      });
      setPlatformConfigs({ ...step1 });

      // Step 2: Upload API Calling & Verification
      setTimeout(() => {
        const step2 = { ...platformConfigs };
        (Object.keys(step2) as PlatformKey[]).forEach((key) => {
          if (step2[key].enabled) {
            step2[key].status = step2[key].scheduleEnabled ? 'scheduled' : 'published';
            step2[key].progress = 100;
          }
        });
        setPlatformConfigs({ ...step2 });
        setIsPublishingAll(false);
        setPublishCompleteAll(true);
      }, 1500);
    }, 1500);
  };

  if (!isOpen) return null;

  const currentCfg = platformConfigs[activePlatformTab];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="bg-[#121622] border border-[#263147] rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#232936] bg-[#161c2b] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-500 via-pink-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-pink-500/25">
              <Share2 className="w-5 h-5 text-white font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Tự Động Đăng Đa Nền Tảng (Facebook • YouTube • TikTok)
                </h2>
                <span className="text-[10px] bg-pink-950 text-pink-300 font-mono font-bold px-2 py-0.5 rounded border border-pink-500/30">
                  Auto-Frame 9:16 & 16:9
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Tự động render tối ưu tỉ lệ khung hình chuẩn và xuất bản trực tiếp lên các kênh mạng xã hội
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Selection Tabs */}
        <div className="flex border-b border-[#232936] bg-[#0e121a] px-4 pt-2 gap-2">
          {/* TikTok Tab (9:16) */}
          <button
            onClick={() => {
              setActivePlatformTab('tiktok');
              setPreviewAspect('9:16');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-t border-x ${
              activePlatformTab === 'tiktok'
                ? 'bg-[#121622] text-cyan-300 border-[#263147] border-b-transparent shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span>TikTok (9:16 Dọc)</span>
            {platformConfigs.tiktok.enabled && (
              <span className="text-[9px] bg-cyan-500/20 text-cyan-400 px-1.5 py-0.5 rounded font-mono font-semibold">
                BẬT
              </span>
            )}
          </button>

          {/* Facebook Reels Tab (9:16) */}
          <button
            onClick={() => {
              setActivePlatformTab('facebook');
              setPreviewAspect('9:16');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-t border-x ${
              activePlatformTab === 'facebook'
                ? 'bg-[#121622] text-blue-400 border-[#263147] border-b-transparent shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Facebook Reels (9:16)</span>
            {platformConfigs.facebook.enabled && (
              <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-mono font-semibold">
                BẬT
              </span>
            )}
          </button>

          {/* YouTube Tab (16:9) */}
          <button
            onClick={() => {
              setActivePlatformTab('youtube');
              setPreviewAspect('16:9');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-t border-x ${
              activePlatformTab === 'youtube'
                ? 'bg-[#121622] text-rose-400 border-[#263147] border-b-transparent shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>YouTube (16:9 Ngang)</span>
            {platformConfigs.youtube.enabled && (
              <span className="text-[9px] bg-rose-500/20 text-rose-400 px-1.5 py-0.5 rounded font-mono font-semibold">
                BẬT
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 custom-scrollbar">
          {/* Left Column: Platform Options & Metadata (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Enable Toggle & Account Header */}
            <div className="bg-[#0e121a] border border-[#222b3d] rounded-xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="enable-platform-checkbox"
                  checked={currentCfg.enabled}
                  onChange={(e) => updateConfig(activePlatformTab, { enabled: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-900 cursor-pointer"
                />
                <div>
                  <label htmlFor="enable-platform-checkbox" className="text-xs font-bold text-slate-200 cursor-pointer">
                    Bật đăng tự động lên {activePlatformTab.toUpperCase()}
                  </label>
                  <p className="text-[11px] text-slate-400 font-mono">{currentCfg.accountName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Khung hình chuẩn:</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-mono">
                  {currentCfg.targetFormat}
                </span>
              </div>
            </div>

            {/* Title / Headline */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Tiêu Đề Video ({activePlatformTab.toUpperCase()})
              </label>
              <input
                type="text"
                value={currentCfg.title}
                onChange={(e) => updateConfig(activePlatformTab, { title: e.target.value })}
                className="w-full bg-[#0d1017] border border-[#2b364c] focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
              />
            </div>

            {/* Caption & Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center justify-between">
                <span>Nội Dung Mô Tả / Caption</span>
                <span className="text-[11px] text-slate-500 font-mono">{currentCfg.caption.length} ký tự</span>
              </label>
              <textarea
                rows={4}
                value={currentCfg.caption}
                onChange={(e) => updateConfig(activePlatformTab, { caption: e.target.value })}
                className="w-full bg-[#0d1017] border border-[#2b364c] focus:border-cyan-500 rounded-lg p-2.5 text-xs text-slate-200 outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Smart Framing & Background Style for 9:16 */}
            {currentCfg.targetFormat === '9:16' && (
              <div className="bg-[#0e121a] border border-[#222b3d] rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-pink-400" />
                    <span>Xử Lý Khung Hình Dọc 9:16 (Auto-Frame Engine)</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold">CUDA GPU LANCZOS</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSmartBackground('blur_mirror')}
                    className={`p-2 rounded-lg text-left border transition-all ${
                      smartBackground === 'blur_mirror'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-[#141926] text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-semibold block">Nền Mờ Blur</span>
                    <span className="text-[10px] text-slate-500 block">Nhân đôi & làm mờ nền</span>
                  </button>

                  <button
                    onClick={() => setSmartBackground('smart_crop')}
                    className={`p-2 rounded-lg text-left border transition-all ${
                      smartBackground === 'smart_crop'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-[#141926] text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-semibold block">Cắt Trọng Tâm</span>
                    <span className="text-[10px] text-slate-500 block">Phóng to tràn 9:16</span>
                  </button>

                  <button
                    onClick={() => setSmartBackground('black_bars')}
                    className={`p-2 rounded-lg text-left border transition-all ${
                      smartBackground === 'black_bars'
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        : 'bg-[#141926] text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-semibold block">Dải Đen Cinematic</span>
                    <span className="text-[10px] text-slate-500 block">Viền trên & dưới đen</span>
                  </button>
                </div>
              </div>
            )}

            {/* Schedule & Privacy Settings */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#0e121a] border border-[#222b3d] rounded-xl p-3 space-y-2">
                <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Quyền Riêng Tư</span>
                </label>
                <select
                  value={currentCfg.privacy}
                  onChange={(e: any) => updateConfig(activePlatformTab, { privacy: e.target.value })}
                  className="w-full bg-[#131722] border border-[#2b364c] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                >
                  <option value="public">Công Khai (Mọi người - Đề xuất)</option>
                  <option value="unlisted">Không Công Khai (Chỉ người có link)</option>
                  <option value="private">Riêng Tư (Chỉ mình tôi)</option>
                </select>
              </div>

              <div className="bg-[#0e121a] border border-[#222b3d] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    <span>Lên Lịch Đăng</span>
                  </label>
                  <input
                    type="checkbox"
                    checked={currentCfg.scheduleEnabled}
                    onChange={(e) => updateConfig(activePlatformTab, { scheduleEnabled: e.target.checked })}
                    className="w-3.5 h-3.5 rounded border-slate-700 text-amber-500 focus:ring-0 bg-slate-900 cursor-pointer"
                  />
                </div>
                <select
                  disabled={!currentCfg.scheduleEnabled}
                  value={currentCfg.scheduleTime}
                  onChange={(e) => updateConfig(activePlatformTab, { scheduleTime: e.target.value })}
                  className="w-full bg-[#131722] border border-[#2b364c] disabled:opacity-50 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                >
                  <option value="11:30">Khung giờ vàng trưa: 11:30</option>
                  <option value="19:00">Khung giờ vàng tối 1: 19:00</option>
                  <option value="20:30">Khung giờ vàng tối 2: 20:30</option>
                  <option value="22:00">Khung giờ đêm: 22:00</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Phone / Screen Mockup Preview (5 cols) */}
          <div className="lg:col-span-5 bg-[#0e121a] border border-[#222b3d] rounded-xl p-4 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>Xem Trước Hiển Thị ({previewAspect})</span>
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setPreviewAspect('9:16')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                    previewAspect === '9:16' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  9:16 Phone
                </button>
                <button
                  onClick={() => setPreviewAspect('16:9')}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all ${
                    previewAspect === '16:9' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  16:9 Screen
                </button>
              </div>
            </div>

            {/* Phone Mockup Frame */}
            <div
              className={`relative rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-black flex items-center justify-center transition-all ${
                previewAspect === '9:16' ? 'w-56 h-96' : 'w-full aspect-video my-auto'
              }`}
            >
              {/* Background simulation */}
              {previewAspect === '9:16' && smartBackground === 'blur_mirror' && (
                <div
                  className="absolute inset-0 bg-cover bg-center blur-md opacity-40 scale-110"
                  style={{
                    backgroundImage:
                      'url(https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=480&auto=format&fit=crop&q=80)'
                  }}
                />
              )}

              {/* Center Video Content */}
              <div
                className={`relative overflow-hidden ${
                  previewAspect === '9:16' && smartBackground !== 'smart_crop'
                    ? 'w-full aspect-video z-10 rounded shadow-lg'
                    : 'w-full h-full'
                }`}
              >
                <img
                  src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=640&auto=format&fit=crop&q=80"
                  alt="Video Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Social UI Overlay Elements (TikTok / Reels Style) */}
              {previewAspect === '9:16' && (
                <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 z-20">
                  <div className="flex justify-between items-center text-white/80 text-[10px]">
                    <span className="font-bold">Following | For You</span>
                    <span className="font-mono">LIVE</span>
                  </div>

                  {/* Right side interaction buttons */}
                  <div className="self-end space-y-3 text-white text-center text-[10px]">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/80 mx-auto flex items-center justify-center text-xs font-bold">
                      +
                    </div>
                    <div>
                      <div className="w-7 h-7 rounded-full bg-black/40 backdrop-blur mx-auto flex items-center justify-center">
                        ❤️
                      </div>
                      <span>24.5K</span>
                    </div>
                    <div>
                      <div className="w-7 h-7 rounded-full bg-black/40 backdrop-blur mx-auto flex items-center justify-center">
                        💬
                      </div>
                      <span>1.2K</span>
                    </div>
                    <div>
                      <div className="w-7 h-7 rounded-full bg-black/40 backdrop-blur mx-auto flex items-center justify-center">
                        ↗️
                      </div>
                      <span>850</span>
                    </div>
                  </div>

                  {/* Bottom Caption */}
                  <div className="text-white text-[10px] space-y-1">
                    <p className="font-bold text-cyan-300">{currentCfg.accountName}</p>
                    <p className="line-clamp-2 text-[9px] text-slate-200">{currentCfg.caption}</p>
                    <div className="flex items-center gap-1 text-[8px] text-slate-300">
                      <Music className="w-2.5 h-2.5 animate-spin" />
                      <span>Original Audio - AI Voiceover 4K</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Status & Progress */}
            {isPublishingAll && (
              <div className="w-full space-y-1 pt-3">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-cyan-400 flex items-center gap-1 font-bold">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Đang render NVENC & xuất bản...
                  </span>
                  <span className="text-emerald-400 font-bold">60 FPS (Fast NVENC)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-pink-500 animate-pulse w-full" />
                </div>
              </div>
            )}

            {publishCompleteAll && (
              <div className="w-full bg-emerald-950/70 border border-emerald-500/40 rounded-xl p-2.5 mt-3 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="font-bold">Đã xuất bản thành công!</p>
                  <p className="text-[10px] text-emerald-400">
                    Video đã được tải lên TikTok (9:16), Facebook Reels (9:16) và YouTube (16:9).
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="w-full pt-3 space-y-2 border-t border-[#232936] mt-3">
              <button
                onClick={handlePublishAll}
                disabled={isPublishingAll}
                className="w-full py-3 px-4 bg-gradient-to-r from-rose-500 via-pink-500 to-indigo-600 hover:from-rose-400 hover:via-pink-400 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 active:scale-98"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isPublishingAll
                    ? 'Đang Render & Tự Động Đăng...'
                    : publishCompleteAll
                    ? 'Đăng Lại Tất Cả Nền Tảng'
                    : 'Xuất & Tự Động Đăng Lên Tất Cả Nền Tảng (FB, YT, TikTok)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
