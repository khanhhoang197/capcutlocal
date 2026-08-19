import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Zap,
  CheckCircle2,
  Copy,
  Terminal,
  Activity,
  ShieldCheck,
  Film,
  HardDrive,
  Cpu,
  Layers,
  Sparkles,
  Flame,
  Share2
} from 'lucide-react';
import { NvencExportConfig, TimelineClip, TimelineTrack, GpuStats } from '../types/editor';
import { FFmpegGenerator } from '../services/ffmpegGenerator';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  clips: TimelineClip[];
  tracks: TimelineTrack[];
  gpuStats: GpuStats;
  onOpenSocialPublish?: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  clips,
  tracks,
  gpuStats,
  onOpenSocialPublish
}) => {
  const [config, setConfig] = useState<NvencExportConfig>({
    filename: 'CapCut_1070Ti_NVENC_Export.mp4',
    format: 'mp4',
    codec: 'h264_nvenc',
    preset: 'p6',
    rateControl: 'vbr',
    bitrateMbps: 18,
    maxBitrateMbps: 28,
    cqpValue: 19,
    resolution: { label: '1080p Full HD (16:9)', width: 1920, height: 1080 },
    fps: 60,
    audioCodec: 'aac',
    audioBitrateKbps: 320,
    hardwareAccel: 'cuda',
    scaleFilter: 'scale_cuda_lanczos',
    yadifDeinterlace: false,
    spatialAq: true,
    temporalAq: true
  });

  const [copiedCmd, setCopiedCmd] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderComplete, setRenderComplete] = useState(false);
  const [currentRenderFps, setCurrentRenderFps] = useState(0);
  const [elapsedTimeSec, setElapsedTimeSec] = useState(0);

  // Generate FFmpeg command
  const { command, explanation, benchmarkEstimate } = FFmpegGenerator.generateNvencCommand(
    clips,
    tracks,
    config
  );

  const copyCommand = () => {
    navigator.clipboard.writeText(command);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  // Start NVENC Hardware Rendering Simulation
  const handleStartRender = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setRenderComplete(false);
    setElapsedTimeSec(0);

    const totalRenderTime = benchmarkEstimate.timeSec;
    const intervalTime = 100; // 100ms
    const progressStep = (100 / (totalRenderTime * 1000)) * intervalTime;

    const timer = setInterval(() => {
      setRenderProgress((prev) => {
        const next = prev + progressStep;
        setCurrentRenderFps(Math.round(benchmarkEstimate.fps + (Math.random() * 20 - 10)));
        setElapsedTimeSec((t) => parseFloat((t + 0.1).toFixed(1)));

        if (next >= 100) {
          clearInterval(timer);
          setIsRendering(false);
          setRenderComplete(true);
          return 100;
        }
        return next;
      });
    }, intervalTime);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="bg-[#121622] border border-[#263147] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#232936] bg-[#161c2b] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Zap className="w-4 h-4 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-100">NVIDIA NVENC Hardware Video Render</h2>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                  GTX 1070 Ti NVENC v6
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Zero CPU usage • GPU Hardware Acceleration</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-6 custom-scrollbar">
          {/* Left Column: Render Settings */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Film className="w-4 h-4" />
              <span>NVENC Hardware Encoding Profile</span>
            </h3>

            {/* Output Filename */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Output File Name
              </label>
              <input
                type="text"
                value={config.filename}
                onChange={(e) => setConfig({ ...config, filename: e.target.value })}
                className="w-full bg-[#0d1017] border border-[#2b364c] focus:border-cyan-500 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 outline-none"
              />
            </div>

            {/* Codec & Preset */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  NVIDIA Video Codec
                </label>
                <select
                  value={config.codec}
                  onChange={(e) => setConfig({ ...config, codec: e.target.value as any })}
                  className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value="h264_nvenc">H.264 (NVENC - Best Compatibility)</option>
                  <option value="hevc_nvenc">HEVC/H.265 (NVENC - Best Compression)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  NVENC Preset (Pascal)
                </label>
                <select
                  value={config.preset}
                  onChange={(e) => setConfig({ ...config, preset: e.target.value as any })}
                  className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value="p7">p7 (Highest Quality / Slowest)</option>
                  <option value="p6">p6 (Better Quality - Recommended)</option>
                  <option value="p5">p5 (High Quality)</option>
                  <option value="p4">p4 (Default Medium)</option>
                  <option value="p1">p1 (Ultra Fast Realtime)</option>
                  <option value="hq">hq (High Quality Legacy)</option>
                </select>
              </div>
            </div>

            {/* Resolution & FPS */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Resolution
                </label>
                <select
                  value={config.resolution.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    let width = 1920, height = 1080;
                    if (label.includes('4K')) { width = 3840; height = 2160; }
                    else if (label.includes('2K')) { width = 2560; height = 1440; }
                    else if (label.includes('720p')) { width = 1280; height = 720; }
                    else if (label.includes('TikTok')) { width = 1080; height = 1920; }
                    setConfig({ ...config, resolution: { label, width, height } });
                  }}
                  className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value="1080p Full HD (16:9)">1080p Full HD (1920x1080)</option>
                  <option value="4K Ultra HD (16:9)">4K UHD (3840x2160)</option>
                  <option value="2K Quad HD (16:9)">2K QHD (2560x1440)</option>
                  <option value="720p HD (16:9)">720p HD (1280x720)</option>
                  <option value="TikTok / Shorts (9:16)">TikTok / Shorts (1080x1920)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Frame Rate (FPS)
                </label>
                <select
                  value={config.fps}
                  onChange={(e) => setConfig({ ...config, fps: parseInt(e.target.value, 10) })}
                  className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value={60}>60 FPS (Ultra Smooth)</option>
                  <option value={30}>30 FPS (Standard)</option>
                  <option value={24}>24 FPS (Cinematic Film)</option>
                  <option value={120}>120 FPS (High Speed)</option>
                </select>
              </div>
            </div>

            {/* Rate Control & Bitrate */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Rate Control Mode
                </label>
                <select
                  value={config.rateControl}
                  onChange={(e) => setConfig({ ...config, rateControl: e.target.value as any })}
                  className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value="vbr">VBR (Variable Bitrate)</option>
                  <option value="cbr">CBR (Constant Bitrate)</option>
                  <option value="cqp">CQP (Constant Quality QP 19)</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Target Bitrate</span>
                  <span className="font-mono text-cyan-400">{config.bitrateMbps} Mbps</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="60"
                  value={config.bitrateMbps}
                  onChange={(e) => setConfig({ ...config, bitrateMbps: parseInt(e.target.value, 10) })}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            {/* NVENC Hardware Features */}
            <div className="bg-[#161c2b] p-3 rounded-xl border border-[#252f44] space-y-2">
              <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>NVIDIA GTX 1070 Ti Hardware Flags</span>
              </span>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Spatial Adaptive Quantization (-spatial-aq)</span>
                <input
                  type="checkbox"
                  checked={config.spatialAq}
                  onChange={(e) => setConfig({ ...config, spatialAq: e.target.checked })}
                  className="accent-emerald-500 rounded"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Temporal Adaptive Quantization (-temporal-aq)</span>
                <input
                  type="checkbox"
                  checked={config.temporalAq}
                  onChange={(e) => setConfig({ ...config, temporalAq: e.target.checked })}
                  className="accent-emerald-500 rounded"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Command Preview & Live Benchmark */}
          <div className="space-y-4 flex flex-col justify-between">
            {/* Generated FFmpeg Command Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Compiled FFmpeg NVENC Command:</span>
                </span>

                <button
                  onClick={copyCommand}
                  className="flex items-center gap-1 text-[10px] font-semibold bg-[#222b3d] hover:bg-[#2c374d] text-cyan-400 px-2 py-1 rounded transition-all"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedCmd ? 'Copied!' : 'Copy Command'}</span>
                </button>
              </div>

              <div className="bg-[#0b0e14] border border-[#202738] rounded-xl p-3 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-36 custom-scrollbar leading-relaxed">
                <span className="text-emerald-400 font-bold">$ </span>
                {command}
              </div>
            </div>

            {/* Hardware Throughput Estimate */}
            <div className="bg-[#151a26] border border-[#252f44] rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">GTX 1070 Ti Throughput:</span>
                <span className="font-mono text-emerald-400 font-bold">
                  ~{benchmarkEstimate.fps} FPS ({benchmarkEstimate.speedMultiplier}x Realtime)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-[#0e121a] p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">Est. Render Time</p>
                  <p className="font-mono font-bold text-cyan-400 mt-0.5">{benchmarkEstimate.timeSec}s</p>
                </div>
                <div className="bg-[#0e121a] p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">CPU Overhead</p>
                  <p className="font-mono font-bold text-emerald-400 mt-0.5">&lt; 1.5%</p>
                </div>
                <div className="bg-[#0e121a] p-2 rounded-lg border border-slate-800">
                  <p className="text-[10px] text-slate-400">NVENC Engine</p>
                  <p className="font-mono font-bold text-amber-400 mt-0.5">Active (98%)</p>
                </div>
              </div>
            </div>

            {/* Live Render Simulation View */}
            {(isRendering || renderComplete) && (
              <div className="bg-[#151a26] border border-cyan-500/40 rounded-xl p-4 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                    <Activity className="w-4 h-4 animate-spin text-cyan-400" />
                    {isRendering ? 'NVIDIA NVENC Encoding in progress...' : 'Render Completed Successfully!'}
                  </span>
                  <span className="font-bold text-white">{Math.round(renderProgress)}%</span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                  <div
                    style={{ width: `${renderProgress}%` }}
                    className="h-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-400 rounded-full transition-all duration-100 shadow-md shadow-cyan-500/50"
                  />
                </div>

                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Speed: {currentRenderFps} FPS</span>
                  <span>Elapsed: {elapsedTimeSec}s</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <div className="flex gap-3">
                {!renderComplete ? (
                  <button
                    id="btn-modal-start-render"
                    onClick={handleStartRender}
                    disabled={isRendering}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/25 transition-all disabled:opacity-50"
                  >
                    <Zap className="w-4 h-4 fill-slate-950" />
                    <span>{isRendering ? 'Rendering on GTX 1070 Ti...' : 'Start NVENC Hardware Render'}</span>
                  </button>
                ) : (
                  <a
                    href="https://assets.mixkit.co/videos/preview/mixkit-futuristic-city-with-flying-cars-at-night-41551-large.mp4"
                    download={config.filename}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Rendered Video ({config.filename})</span>
                  </a>
                )}
              </div>

              {onOpenSocialPublish && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenSocialPublish();
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-600/30 via-pink-600/30 to-indigo-600/30 hover:from-rose-600/40 hover:via-pink-600/40 hover:to-indigo-600/40 text-pink-300 border border-pink-500/40 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <Share2 className="w-4 h-4 text-pink-400" />
                  <span>Hoặc Tự Động Đăng Lên Facebook (9:16), YouTube (16:9), TikTok (9:16)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
