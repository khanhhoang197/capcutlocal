import React, { useState } from 'react';
import { 
  Zap, 
  Sparkles, 
  FolderCode, 
  Activity, 
  Download, 
  Film, 
  ShieldCheck, 
  Maximize, 
  HardDrive,
  Flame,
  Gauge,
  Mic,
  DownloadCloud,
  Share2
} from 'lucide-react';
import { GpuStats } from '../types/editor';

interface HeaderProps {
  activeTab: 'editor' | 'ai_upscale' | 'desktop_code' | 'benchmark';
  setActiveTab: (tab: 'editor' | 'ai_upscale' | 'desktop_code' | 'benchmark') => void;
  gpuStats: GpuStats;
  onOpenExport: () => void;
  onOpenAiUpscale: () => void;
  onOpenSceneNarration?: () => void;
  onOpenDownloader?: () => void;
  onOpenSocialPublish?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  gpuStats,
  onOpenExport,
  onOpenAiUpscale,
  onOpenSceneNarration,
  onOpenDownloader,
  onOpenSocialPublish
}) => {
  const [showGpuDetails, setShowGpuDetails] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header
      id="header-main"
      className="h-[50px] bg-[#10141e] border-b border-[#1f2738] px-3.5 flex items-center justify-between z-30 shrink-0 select-none whitespace-nowrap overflow-hidden"
    >
      {/* Left: Brand & Navigation Tabs */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-emerald-500 flex items-center justify-center shadow-md shadow-cyan-500/20 shrink-0">
            <Film className="w-4 h-4 text-slate-950 font-bold" />
          </div>
          <span className="font-bold text-xs text-slate-100 tracking-tight hidden sm:inline">
            CapCut GPU
          </span>
        </div>

        <div className="h-4 w-px bg-[#1f2738] mx-1 hidden sm:block" />

        {/* View Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-[#141926] p-0.5 rounded-lg border border-[#1f2738]">
          <button
            id="nav-tab-editor"
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'editor'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-[#1f283a]'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>

          <button
            id="nav-tab-ai-upscale"
            onClick={() => setActiveTab('ai_upscale')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'ai_upscale'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-[#1f283a]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI 4K</span>
          </button>

          <button
            id="nav-tab-desktop-code"
            onClick={() => setActiveTab('desktop_code')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'desktop_code'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-[#1f283a]'
            }`}
          >
            <FolderCode className="w-3.5 h-3.5" />
            <span>CUDA Code</span>
          </button>

          <button
            id="nav-tab-benchmark"
            onClick={() => setActiveTab('benchmark')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'benchmark'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-[#1f283a]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Benchmark</span>
          </button>
        </nav>
      </div>

      {/* Right: Compact GPU Telemetry & Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Compact, Single-Line GPU Telemetry Pill */}
        <div
          onClick={() => setShowGpuDetails(!showGpuDetails)}
          className="relative cursor-pointer flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#141926] border border-[#1f2738] hover:border-emerald-500/40 transition-colors text-[11px] font-mono whitespace-nowrap"
          title="Click to view full NVIDIA GTX 1070 Ti CUDA telemetry"
        >
          <div className="flex items-center gap-1 text-emerald-400 font-bold">
            <Zap className="w-3.5 h-3.5 fill-emerald-400/20" />
            <span>GTX 1070 Ti</span>
          </div>

          <span className="text-slate-600">|</span>

          <div className="flex items-center gap-1 text-slate-300">
            <HardDrive className="w-3 h-3 text-cyan-400" />
            <span>{Math.round(gpuStats.vramUsedMB / 1024 * 10) / 10}/{Math.round(gpuStats.vramTotalMB / 1024)}GB</span>
          </div>

          <span className="text-slate-600">|</span>

          <div className="flex items-center gap-1 text-slate-300">
            <Gauge className="w-3 h-3 text-amber-400" />
            <span>{gpuStats.gpuUtilization}%</span>
          </div>

          <span className="text-slate-600">|</span>

          <div className="flex items-center gap-1 text-slate-300">
            <Flame className="w-3 h-3 text-rose-400" />
            <span>{gpuStats.temperatureC}°C</span>
          </div>

          <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold border border-emerald-500/20 ml-0.5">
            NVENC
          </span>

          {/* Expanded GPU Telemetry Dropdown */}
          {showGpuDetails && (
            <div className="absolute right-0 top-10 w-80 bg-[#161c28] border border-[#2f3b55] rounded-xl p-4 shadow-2xl z-50 text-xs text-left">
              <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-slate-100">NVIDIA Hardware Specs</span>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                  PCIe 3.0 x16
                </span>
              </div>

              <div className="space-y-2 font-mono text-[11px]">
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Device Model:</span>
                  <span className="font-semibold text-white">NVIDIA GeForce GTX 1070 Ti</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">CUDA Cores:</span>
                  <span className="text-cyan-400 font-bold">2,432 Cores</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Memory / VRAM:</span>
                  <span className="text-slate-200">8,192 MB GDDR5 (256-bit)</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">NVENC Engine:</span>
                  <span className="text-emerald-400 font-bold">NVENC v6 (Pascal 2x Streams)</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Driver & CUDA:</span>
                  <span className="text-slate-300">Driver {gpuStats.driverVersion} (CUDA {gpuStats.cudaVersion})</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-400">Core Clock:</span>
                  <span className="text-amber-400">{gpuStats.clockMHz} MHz</span>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-700/80 text-[10px] text-slate-400 leading-relaxed font-sans">
                ✓ Video decoding (CUVID), Real-ESRGAN AI, and export encoding (NVENC) are locked to this GPU.
              </div>
            </div>
          )}
        </div>

        {/* Tải Video Button */}
        {onOpenDownloader && (
          <button
            id="btn-quick-download-video"
            onClick={onOpenDownloader}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#141926] hover:bg-[#1c2436] text-cyan-300 border border-cyan-500/40 text-xs font-semibold transition-all shadow-sm"
            title="Tải video tự động từ Link & gán Cookie"
          >
            <DownloadCloud className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tải Video</span>
          </button>
        )}

        {/* Thuyết Minh AI Button */}
        {onOpenSceneNarration && (
          <button
            id="btn-quick-ai-narration"
            onClick={onOpenSceneNarration}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-violet-600/30 to-cyan-600/30 hover:from-violet-600/40 hover:to-cyan-600/40 text-cyan-300 border border-cyan-500/40 text-xs font-semibold transition-all shadow-sm"
            title="Thuyết minh AI tự động theo cảnh"
          >
            <Mic className="w-3.5 h-3.5 text-cyan-400" />
            <span>Thuyết Minh AI</span>
          </button>
        )}

        {/* Đăng Đa Nền Tảng Button */}
        {onOpenSocialPublish && (
          <button
            id="btn-quick-social-publish"
            onClick={onOpenSocialPublish}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gradient-to-r from-rose-600/30 to-indigo-600/30 hover:from-rose-600/40 hover:to-indigo-600/40 text-pink-300 border border-pink-500/40 text-xs font-semibold transition-all shadow-sm"
            title="Tự động đăng TikTok, YouTube, Facebook"
          >
            <Share2 className="w-3.5 h-3.5 text-pink-400" />
            <span>Đăng Video</span>
          </button>
        )}

        {/* Primary Export NVENC Button */}
        <button
          id="btn-header-export-nvenc"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/25 transition-all active:scale-95"
        >
          <Download className="w-3.5 h-3.5 text-slate-950" />
          <span>Export NVENC</span>
        </button>

        {/* Fullscreen Toggle */}
        <button
          onClick={toggleFullscreen}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#1f283a] transition-colors"
          title="Toàn màn hình"
        >
          <Maximize className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
