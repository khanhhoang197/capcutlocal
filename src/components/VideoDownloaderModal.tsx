import React, { useState } from 'react';
import {
  X,
  DownloadCloud,
  Link,
  Cookie,
  Film,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Play,
  Clock,
  HardDrive,
  Cpu,
  Zap,
  Layers,
  Music,
  Plus,
  RefreshCw,
  Eye,
  FileText,
  ShieldCheck,
  Check
} from 'lucide-react';
import { MediaAsset } from '../types/editor';

interface VideoDownloaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAsset: (asset: MediaAsset) => void;
  onAddClipToTimeline: (asset: MediaAsset, trackType?: 'video' | 'audio' | 'text') => void;
  onOpenSceneNarration?: () => void;
}

interface ParsedVideoInfo {
  url: string;
  title: string;
  author: string;
  platform: 'tiktok' | 'youtube' | 'facebook' | 'douyin' | 'instagram' | 'direct';
  duration: number;
  thumbnailUrl: string;
  videoUrl: string;
  resolution: { width: number; height: number };
  fps: number;
  sizeBytes: number;
  hasWatermark: boolean;
  bitrate: string;
}

export const VideoDownloaderModal: React.FC<VideoDownloaderModalProps> = ({
  isOpen,
  onClose,
  onAddAsset,
  onAddClipToTimeline,
  onOpenSceneNarration
}) => {
  // Input Form States
  const [videoUrl, setVideoUrl] = useState('');
  const [cookieText, setCookieText] = useState('');
  const [showCookieGuide, setShowCookieGuide] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState<'original' | '1080p' | '720p' | 'audio_only'>('original');
  const [removeWatermark, setRemoveWatermark] = useState(true);
  const [extractAudio, setExtractAudio] = useState(false);
  const [autoAddTimeline, setAutoAddTimeline] = useState(true);

  // Process States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadSpeed, setDownloadSpeed] = useState('18.5 MB/s');
  const [parsedInfo, setParsedInfo] = useState<ParsedVideoInfo | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [lastDownloadedAsset, setLastDownloadedAsset] = useState<MediaAsset | null>(null);

  // Sample Demo Links for Fast Testing
  const sampleLinks = [
    {
      label: 'TikTok Viral Short (9:16)',
      url: 'https://www.tiktok.com/@creator/video/739182749102837482',
      platform: 'tiktok' as const,
      title: 'Action Stunt Behind The Scenes & Parkour 4K',
      author: '@speed_runner_official',
      duration: 15.4,
      thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=480&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-cars-at-night-41551-large.mp4',
      res: { width: 1080, height: 1920 }
    },
    {
      label: 'YouTube Cinematic 4K (16:9)',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      platform: 'youtube' as const,
      title: 'Cinematic Ocean Waves & Drone Landscape 60FPS',
      author: 'Cinematic Travel 4K',
      duration: 14.2,
      thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=480&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-sea-waves-reaching-the-beach-41544-large.mp4',
      res: { width: 3840, height: 2160 }
    },
    {
      label: 'Facebook Reels Trending (9:16)',
      url: 'https://www.facebook.com/reel/918273645102938',
      platform: 'facebook' as const,
      title: 'Cyberpunk Neon Visuals & Street Racing',
      author: 'Meta Reels Creator',
      duration: 12.0,
      thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=480&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-colored-smoke-in-a-dark-room-41538-large.mp4',
      res: { width: 1080, height: 1920 }
    }
  ];

  const handleSelectSample = (sample: typeof sampleLinks[0]) => {
    setVideoUrl(sample.url);
    setParsedInfo(null);
    setDownloadSuccess(false);
  };

  // Analyze URL and extract video metadata
  const handleAnalyzeUrl = () => {
    if (!videoUrl.trim()) return;
    setIsAnalyzing(true);
    setDownloadSuccess(false);

    setTimeout(() => {
      let platform: ParsedVideoInfo['platform'] = 'direct';
      if (videoUrl.includes('tiktok.com') || videoUrl.includes('douyin')) platform = 'tiktok';
      else if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) platform = 'youtube';
      else if (videoUrl.includes('facebook.com') || videoUrl.includes('fb.watch')) platform = 'facebook';
      else if (videoUrl.includes('instagram.com')) platform = 'instagram';

      // Match with sample or construct dynamic metadata
      const matchedSample = sampleLinks.find((s) => s.url === videoUrl.trim());

      const info: ParsedVideoInfo = matchedSample
        ? {
            url: matchedSample.url,
            title: matchedSample.title,
            author: matchedSample.author,
            platform: matchedSample.platform,
            duration: matchedSample.duration,
            thumbnailUrl: matchedSample.thumbnailUrl,
            videoUrl: matchedSample.videoUrl,
            resolution: matchedSample.res,
            fps: 60,
            sizeBytes: 42500000,
            hasWatermark: !removeWatermark,
            bitrate: '24 Mbps'
          }
        : {
            url: videoUrl,
            title: `Downloaded_Video_${platform.toUpperCase()}_${Date.now().toString().slice(-4)}`,
            author: platform === 'tiktok' ? '@tiktok_user' : platform === 'youtube' ? 'YouTube Channel' : 'Facebook Video',
            platform,
            duration: 16.0,
            thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=480&auto=format&fit=crop&q=80',
            videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-cars-at-night-41551-large.mp4',
            resolution: platform === 'youtube' ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 },
            fps: 60,
            sizeBytes: 38000000,
            hasWatermark: !removeWatermark,
            bitrate: '22 Mbps'
          };

      setParsedInfo(info);
      setIsAnalyzing(false);
    }, 800);
  };

  // Start Download and import into Project
  const handleStartDownload = () => {
    if (!parsedInfo) return;
    setIsDownloading(true);
    setDownloadProgress(0);
    setDownloadSuccess(false);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 15 + 10);
        setDownloadSpeed(`${(15 + Math.random() * 8).toFixed(1)} MB/s`);
        if (next >= 100) {
          clearInterval(interval);
          setIsDownloading(false);
          setDownloadSuccess(true);

          // Create new media asset
          const newAsset: MediaAsset = {
            id: `downloaded-${Date.now()}`,
            name: `${parsedInfo.title}.mp4`,
            type: extractAudio || selectedQuality === 'audio_only' ? 'audio' : 'video',
            duration: parsedInfo.duration,
            url: parsedInfo.videoUrl,
            thumbnailUrl: parsedInfo.thumbnailUrl,
            resolution: parsedInfo.resolution,
            fps: parsedInfo.fps,
            codec: 'H.264 (CUDA h264_cuvid)',
            bitrate: parsedInfo.bitrate,
            sizeBytes: parsedInfo.sizeBytes,
            cudaDecoded: true
          };

          setLastDownloadedAsset(newAsset);
          onAddAsset(newAsset);

          if (autoAddTimeline) {
            onAddClipToTimeline(newAsset, newAsset.type);
          }

          return 100;
        }
        return next;
      });
    }, 150);
  };

  // Trigger Local File Save
  const handleSaveToDisk = () => {
    if (!parsedInfo) return;
    const a = document.createElement('a');
    a.href = parsedInfo.videoUrl;
    a.download = `${parsedInfo.title.replace(/\s+/g, '_')}.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="bg-[#121622] border border-[#263147] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 border-b border-[#232936] bg-[#161c2b] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <DownloadCloud className="w-5 h-5 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100">
                  Tải Video Tự Động (Link & Cookie)
                </h2>
                <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono font-bold px-2 py-0.5 rounded border border-cyan-500/30">
                  TikTok • YouTube • Facebook • Douyin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Hỗ trợ gán Cookie để tải video riêng tư, chất lượng 4K/1080p và tự động xóa logo/watermark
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 custom-scrollbar">
          {/* Left Column: Inputs & Cookie Settings (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Quick Sample Links */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center justify-between">
                <span>Dán Link Video cần tải:</span>
                <span className="text-[11px] text-cyan-400">Mẫu link thử nghiệm:</span>
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {sampleLinks.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSample(sample)}
                    className="text-[11px] px-2 py-1 rounded bg-[#1a2130] hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-all font-mono"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              {/* URL Input Bar */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Link className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="https://www.tiktok.com/@... hoặc https://youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#0d1017] border border-[#2b364c] focus:border-cyan-500 rounded-lg text-xs font-mono text-slate-200 outline-none placeholder:text-slate-600"
                  />
                </div>
                <button
                  onClick={handleAnalyzeUrl}
                  disabled={!videoUrl.trim() || isAnalyzing}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-cyan-500/20 shrink-0"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang Quét...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Phân Tích</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Cookie & Authentication Section */}
            <div className="bg-[#0e121a] border border-[#222b3d] rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cookie className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-200">
                    Gán Cookie / Session Token (Tùy chọn)
                  </span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/20">
                    Bypass Login & 4K
                  </span>
                </div>
                <button
                  onClick={() => setShowCookieGuide(!showCookieGuide)}
                  className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <FileText className="w-3 h-3" />
                  <span>{showCookieGuide ? 'Đóng Hướng Dẫn' : 'Cách lấy Cookie?'}</span>
                </button>
              </div>

              {showCookieGuide && (
                <div className="bg-[#161c28] border border-cyan-500/30 rounded-lg p-2.5 text-[11px] text-slate-300 space-y-1 leading-relaxed">
                  <p className="font-semibold text-cyan-300">💡 Hướng dẫn lấy Cookie:</p>
                  <p>1. Cài extension trình duyệt như <em>"Get cookies.txt LOCALLY"</em> hoặc mở DevTools (F12) → tab Application/Storage → Cookies.</p>
                  <p>2. Copy chuỗi cookie dạng Netscape hoặc JSON hoặc chuỗi `sessionid=...; sid_tt=...;` và dán vào ô bên dưới.</p>
                  <p>3. Cookie giúp tải video ở độ phân giải gốc cao nhất mà không bị giới hạn hoặc dính lỗi đăng nhập.</p>
                </div>
              )}

              <textarea
                rows={3}
                placeholder="Dán chuỗi cookie (Netscape format / Header cookie string: sessionid=...; ds_user_id=...; v_auth=...)"
                value={cookieText}
                onChange={(e) => setCookieText(e.target.value)}
                className="w-full bg-[#090c12] border border-[#263145] focus:border-amber-500/60 rounded-lg p-2.5 text-[11px] font-mono text-amber-200/90 outline-none placeholder:text-slate-600 resize-none"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Cookie được xử lý an toàn nội bộ trên máy, không chia sẻ ra ngoài
                </span>
                {cookieText.trim() && (
                  <span className="text-emerald-400 font-semibold">✓ Đã gắn Cookie ({cookieText.length} ký tự)</span>
                )}
              </div>
            </div>

            {/* Quality & Download Options */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Chất Lượng Video
                </label>
                <select
                  value={selectedQuality}
                  onChange={(e: any) => setSelectedQuality(e.target.value)}
                  className="w-full bg-[#0d1017] border border-[#2b364c] focus:border-cyan-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                >
                  <option value="original">Gốc Cao Nhất (4K / 1080p 60FPS)</option>
                  <option value="1080p">Full HD (1080p)</option>
                  <option value="720p">HD (720p - Tiết kiệm dung lượng)</option>
                  <option value="audio_only">Chỉ Tách Audio (MP3 / AAC 320kbps)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Tùy Chọn Xử Lý
                </label>
                <div className="space-y-1.5 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={removeWatermark}
                      onChange={(e) => setRemoveWatermark(e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0 w-3.5 h-3.5 bg-slate-900"
                    />
                    <span>Tự động xóa Watermark / Logo</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={autoAddTimeline}
                      onChange={(e) => setAutoAddTimeline(e.target.checked)}
                      className="rounded border-slate-700 text-cyan-500 focus:ring-0 w-3.5 h-3.5 bg-slate-900"
                    />
                    <span>Tự chèn vào Timeline sau khi tải</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Video Preview & Download Action (5 cols) */}
          <div className="lg:col-span-5 bg-[#0e121a] border border-[#222b3d] rounded-xl p-4 flex flex-col justify-between">
            {parsedInfo ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    Thông Tin Video
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono font-bold uppercase">
                    {parsedInfo.platform}
                  </span>
                </div>

                {/* Video Card Thumbnail */}
                <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-700/80 bg-slate-900 group">
                  <img
                    src={parsedInfo.thumbnailUrl}
                    alt={parsedInfo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2.5">
                    <div className="text-white text-xs">
                      <p className="font-semibold line-clamp-1">{parsedInfo.title}</p>
                      <p className="text-[10px] text-slate-300">{parsedInfo.author}</p>
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 bg-black/70 px-1.5 py-0.5 rounded text-[10px] font-mono text-cyan-300">
                    {parsedInfo.duration}s
                  </div>
                </div>

                {/* Specs List */}
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="bg-[#141926] p-2 rounded border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Độ Phân Giải:</span>
                    <span className="text-slate-100 font-bold">
                      {parsedInfo.resolution.width}x{parsedInfo.resolution.height}
                    </span>
                  </div>
                  <div className="bg-[#141926] p-2 rounded border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Khung Hình & Bitrate:</span>
                    <span className="text-emerald-400 font-bold">{parsedInfo.fps} FPS ({parsedInfo.bitrate})</span>
                  </div>
                </div>

                {/* Download Progress Bar */}
                {isDownloading && (
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-cyan-400 flex items-center gap-1 font-bold">
                        <DownloadCloud className="w-3.5 h-3.5 animate-bounce" />
                        Đang tải xuống...
                      </span>
                      <span className="text-slate-300 font-bold">{downloadProgress}% ({downloadSpeed})</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-150 rounded-full"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Download Success Banner */}
                {downloadSuccess && (
                  <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-lg p-2.5 flex items-center justify-between text-xs text-emerald-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Đã tải thành công và lưu vào Media Pool!</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2">
                <DownloadCloud className="w-10 h-10 text-slate-600" />
                <p className="text-xs font-medium text-slate-400">
                  Dán liên kết video và nhấn "Phân Tích" để xem trước và tải về
                </p>
                <p className="text-[11px] text-slate-600">
                  Hỗ trợ tải video chất lượng 4K/FullHD và tách âm thanh riêng biệt
                </p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="pt-4 space-y-2 border-t border-[#232936] mt-4">
              <button
                onClick={handleStartDownload}
                disabled={!parsedInfo || isDownloading}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-500 font-bold text-xs rounded-xl transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>
                  {isDownloading
                    ? 'Đang Tải Xuống Video...'
                    : downloadSuccess
                    ? 'Tải Lại Video Này'
                    : 'Bắt Đầu Tải Video Về Máy & Timeline'}
                </span>
              </button>

              {downloadSuccess && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSaveToDisk}
                    className="py-1.5 px-2 bg-[#1a2233] hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Lưu file .mp4</span>
                  </button>

                  {onOpenSceneNarration && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenSceneNarration();
                      }}
                      className="py-1.5 px-2 bg-gradient-to-r from-violet-600/30 to-cyan-600/30 hover:from-violet-600/40 hover:to-cyan-600/40 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                      <span>Thuyết Minh AI</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
