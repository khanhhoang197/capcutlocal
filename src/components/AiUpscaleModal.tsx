import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Zap,
  Split,
  Terminal,
  Copy,
  CheckCircle2,
  Cpu,
  HardDrive,
  Layers,
  Activity,
  Maximize2
} from 'lucide-react';
import { RealEsrganConfig, GpuStats } from '../types/editor';
import { FFmpegGenerator } from '../services/ffmpegGenerator';

interface AiUpscaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  gpuStats: GpuStats;
}

export const AiUpscaleModal: React.FC<AiUpscaleModalProps> = ({
  isOpen,
  onClose,
  gpuStats
}) => {
  const [upscaleMode, setUpscaleMode] = useState<'realesrgan' | 'ffmpeg_cuda'>('realesrgan');
  const [config, setConfig] = useState<RealEsrganConfig>({
    model: 'realesr-animevideov3',
    scale: 4,
    tileSize: 200, // 200 is optimal for 8GB VRAM
    denoiseStrength: 0.5,
    ttaMode: false,
    gpuId: 0,
    outputFormat: 'mp4'
  });

  const [splitPos, setSplitPos] = useState(50);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const { command, explanation } = FFmpegGenerator.generateRealEsrganCommand(
    'input_video_720p.mp4',
    'output_upscaled_4K.mp4',
    config
  );

  const copyCommand = () => {
    navigator.clipboard.writeText(command);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  const handleStartAiUpscale = () => {
    setIsProcessing(true);
    setProgress(0);
    setIsComplete(false);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 5;
        if (next >= 100) {
          clearInterval(timer);
          setIsProcessing(false);
          setIsComplete(true);
          return 100;
        }
        return next;
      });
    }, 150);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="bg-[#121622] border border-[#263147] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#232936] bg-[#161c2b] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-4 h-4 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-100">AI Video Super-Resolution Studio</h2>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                  NVIDIA CUDA Engine #0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Restore & upscale 720p / 1080p to 4K Ultra HD on GTX 1070 Ti</p>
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
          {/* Left Column: Interactive A/B Comparison Preview */}
          <div className="space-y-3 flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Split className="w-3.5 h-3.5 text-emerald-400" />
                <span>Real-Time AI Reconstruction Preview</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Drag center slider</span>
            </div>

            {/* Split Comparison Image Container */}
            <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-[#252f44] shadow-xl bg-black group">
              {/* Left Side: Low-res 720p frame */}
              <div className="absolute inset-0">
                <img
                  src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=640&auto=format&fit=crop&q=40"
                  alt="Low Res"
                  className="w-full h-full object-cover filter blur-[1.5px]"
                />
                <div className="absolute top-2 left-2 bg-black/80 text-rose-400 font-mono text-[9px] font-bold px-2 py-0.5 rounded border border-rose-500/30">
                  ORIGINAL (720p BLURRED)
                </div>
              </div>

              {/* Right Side: AI 4K Super-Resolution Frame */}
              <div
                style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
                className="absolute inset-0"
              >
                <img
                  src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1920&auto=format&fit=crop&q=95"
                  alt="AI Upscaled 4K"
                  className="w-full h-full object-cover contrast-110 saturate-110"
                />
                <div className="absolute top-2 right-2 bg-black/80 text-emerald-400 font-mono text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                  REAL-ESRGAN 4K CUDA
                </div>
              </div>

              {/* Divider Line & Handle */}
              <div
                style={{ left: `${splitPos}%` }}
                className="absolute top-0 bottom-0 w-0.5 bg-emerald-400 shadow-lg shadow-emerald-500/50 pointer-events-none"
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-[9px] shadow-lg">
                  <Split className="w-3 h-3" />
                </div>
              </div>

              {/* Slider Input */}
              <input
                type="range"
                min="0"
                max="100"
                value={splitPos}
                onChange={(e) => setSplitPos(parseInt(e.target.value, 10))}
                className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full z-10"
              />
            </div>

            {/* VRAM & Hardware Safety Alert */}
            <div className="bg-[#161c2b] p-3 rounded-xl border border-[#252f44] space-y-1 text-xs">
              <div className="flex items-center justify-between text-slate-200">
                <span className="flex items-center gap-1 text-cyan-400 font-semibold">
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>GTX 1070 Ti VRAM Allocation:</span>
                </span>
                <span className="font-mono text-emerald-400 font-bold">
                  2.4 GB / 8.0 GB (Tile size 200)
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Tiling parameter <code className="text-amber-400 font-mono">-t 200</code> breaks 4K frames into CUDA blocks to eliminate VRAM exhaustion while maximizing Pascal Tensor/CUDA core parallelism.
              </p>
            </div>
          </div>

          {/* Right Column: AI Upscaler Settings & CLI Generator */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              {/* Method Selector Tabs */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  AI Upscaling Method:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setUpscaleMode('realesrgan')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      upscaleMode === 'realesrgan'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm'
                        : 'bg-[#151a26] text-slate-400 border-[#232936] hover:text-slate-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-200">Real-ESRGAN CUDA AI</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Deep Neural Network Edge Restoration</p>
                  </button>

                  <button
                    onClick={() => setUpscaleMode('ffmpeg_cuda')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      upscaleMode === 'ffmpeg_cuda'
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 shadow-sm'
                        : 'bg-[#151a26] text-slate-400 border-[#232936] hover:text-slate-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-200">FFmpeg CUDA Scale</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">scale_cuda Lanczos (500+ FPS)</p>
                  </button>
                </div>
              </div>

              {/* Neural Model Selection */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  AI Model Architecture
                </label>
                <select
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value as any })}
                  className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                >
                  <option value="realesr-animevideov3">realesr-animevideov3 (Video / Anime / Fast & Sharp)</option>
                  <option value="realesrgan-x4plus">realesrgan-x4plus (Photorealistic 4K Ultra Detail)</option>
                  <option value="realesrnet-x4plus">realesrnet-x4plus (Smooth Noise Reduction)</option>
                </select>
              </div>

              {/* Scale Factor & Tile Size */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Scale Factor
                  </label>
                  <select
                    value={config.scale}
                    onChange={(e) => setConfig({ ...config, scale: parseInt(e.target.value, 10) as any })}
                    className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none"
                  >
                    <option value={2}>2x (720p → 1440p 2K)</option>
                    <option value={4}>4x (720p / 1080p → 4K UHD)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Tile Size (VRAM)</span>
                    <span className="font-mono text-cyan-400">{config.tileSize} px</span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="400"
                    step="50"
                    value={config.tileSize}
                    onChange={(e) => setConfig({ ...config, tileSize: parseInt(e.target.value, 10) })}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>

              {/* Command Box */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <Terminal className="w-3 h-3 text-emerald-400" />
                    <span>Real-ESRGAN CUDA CLI Command:</span>
                  </span>

                  <button
                    onClick={copyCommand}
                    className="text-[10px] font-semibold bg-[#222b3d] hover:bg-[#2c374d] text-emerald-400 px-2 py-0.5 rounded transition-all"
                  >
                    {copiedCmd ? 'Copied!' : 'Copy'}
                  </button>
                </div>

                <div className="bg-[#0b0e14] border border-[#202738] rounded-xl p-2.5 font-mono text-[10px] text-slate-300 overflow-x-auto max-h-24 custom-scrollbar">
                  <span className="text-emerald-400">$ </span>
                  {command}
                </div>
              </div>
            </div>

            {/* Progress & Run Button */}
            <div className="space-y-2 pt-2">
              {isProcessing && (
                <div className="bg-[#151a26] border border-emerald-500/40 rounded-xl p-3 space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-emerald-400 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                      CUDA Tensor Super-Resolution ({progress}%)
                    </span>
                    <span className="text-slate-400">GPU ID: 0</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
                    <div
                      style={{ width: `${progress}%` }}
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-150"
                    />
                  </div>
                </div>
              )}

              <button
                id="btn-run-ai-upscale"
                onClick={handleStartAiUpscale}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 fill-slate-950" />
                <span>{isProcessing ? 'Upscaling Frames on GTX 1070 Ti...' : 'Start Real-ESRGAN 4K CUDA Upscale'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
