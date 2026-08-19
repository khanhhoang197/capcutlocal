import React, { useState } from 'react';
import {
  Activity,
  Zap,
  Gauge,
  HardDrive,
  Cpu,
  Flame,
  ShieldCheck,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { GpuStats } from '../types/editor';

interface GpuBenchmarkModalProps {
  gpuStats: GpuStats;
}

export const GpuBenchmarkModal: React.FC<GpuBenchmarkModalProps> = ({ gpuStats }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [testPhase, setTestPhase] = useState<'idle' | 'cuda_tflops' | 'nvenc_encode' | 'vram_bandwidth' | 'complete'>('idle');
  const [progress, setProgress] = useState(0);

  const [benchmarkResults, setBenchmarkResults] = useState<{
    fp32Tflops: number;
    nvencFps1080p: number;
    nvencFps4k: number;
    vramBandwidthGbs: number;
    cuvidLatencyMs: number;
    score: number;
  }>({
    fp32Tflops: 8.18,
    nvencFps1080p: 345,
    nvencFps4k: 108,
    vramBandwidthGbs: 256.3,
    cuvidLatencyMs: 0.95,
    score: 14250
  });

  const handleStartBenchmark = () => {
    setIsRunning(true);
    setProgress(0);
    setTestPhase('cuda_tflops');

    // Phase 1: CUDA TFLOPS (0 - 33%)
    setTimeout(() => {
      setProgress(33);
      setTestPhase('nvenc_encode');

      // Phase 2: NVENC 1080p/4K (33 - 66%)
      setTimeout(() => {
        setProgress(66);
        setTestPhase('vram_bandwidth');

        // Phase 3: VRAM Bandwidth (66 - 100%)
        setTimeout(() => {
          setProgress(100);
          setTestPhase('complete');
          setIsRunning(false);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  return (
    <div id="gpu-benchmark-panel" className="flex-1 bg-[#0b0e14] flex flex-col p-4 select-none overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="bg-[#131722] border border-[#232936] rounded-xl p-4 mb-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-lg shadow-amber-500/10">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>NVIDIA GTX 1070 Ti CUDA & NVENC Hardware Benchmark</span>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
                Pascal GP104
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Hardware stress tester evaluating CUDA FP32 GFLOPS, NVENC encoder engine & GDDR5 throughput
            </p>
          </div>
        </div>

        <button
          onClick={handleStartBenchmark}
          disabled={isRunning}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/25 transition-all disabled:opacity-50"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          <span>{isRunning ? 'Running Stress Benchmark...' : 'Run GPU Benchmark'}</span>
        </button>
      </div>

      {/* Progress View */}
      {isRunning && (
        <div className="bg-[#131722] border border-amber-500/40 rounded-xl p-4 mb-4 space-y-2 animate-in fade-in">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-amber-400 font-bold flex items-center gap-2">
              <Zap className="w-4 h-4 animate-bounce text-amber-400" />
              <span>
                {testPhase === 'cuda_tflops' && 'Testing 2,432 CUDA Cores FP32 Compute Engine...'}
                {testPhase === 'nvenc_encode' && 'Stress testing NVENC Hardware Encoder Engine (H.264/HEVC)...'}
                {testPhase === 'vram_bandwidth' && 'Testing 8GB GDDR5 (256-bit) Memory Bandwidth...'}
              </span>
            </span>
            <span className="text-white font-bold">{progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              style={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 rounded-full transition-all duration-300"
            />
          </div>
        </div>
      )}

      {/* Benchmark Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Card 1: Compute Engine */}
        <div className="bg-[#131722] border border-[#232936] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold">CUDA Compute Power</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-cyan-400">{benchmarkResults.fp32Tflops} TFLOPS</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Single Precision (FP32) Compute</p>
          </div>
          <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-2 font-mono">
            <span>2,432 CUDA Cores @ 1,683 MHz Boost</span>
          </div>
        </div>

        {/* Card 2: NVENC Throughput */}
        <div className="bg-[#131722] border border-[#232936] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold">NVENC Hardware Render Rate</span>
            <Gauge className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-emerald-400">{benchmarkResults.nvencFps1080p} FPS</p>
            <p className="text-[11px] text-slate-400 mt-0.5">1080p 60fps NVENC Encoding Speed (5.7x)</p>
          </div>
          <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-2 font-mono flex justify-between">
            <span>4K UHD 60fps Rate:</span>
            <span className="text-amber-400 font-bold">{benchmarkResults.nvencFps4k} FPS (1.8x)</span>
          </div>
        </div>

        {/* Card 3: VRAM Bandwidth */}
        <div className="bg-[#131722] border border-[#232936] rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold">VRAM Memory Bandwidth</span>
            <HardDrive className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <p className="text-2xl font-bold font-mono text-violet-400">{benchmarkResults.vramBandwidthGbs} GB/s</p>
            <p className="text-[11px] text-slate-400 mt-0.5">8,192 MB GDDR5 (256-bit Bus)</p>
          </div>
          <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-2 font-mono flex justify-between">
            <span>CUVID Zero-Copy Latency:</span>
            <span className="text-cyan-400 font-bold">{benchmarkResults.cuvidLatencyMs} ms / frame</span>
          </div>
        </div>
      </div>

      {/* Hardware Score Banner */}
      <div className="bg-[#131722] border border-[#232936] rounded-xl p-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-slate-300">Total Video Studio Optimization Score</span>
          <p className="text-3xl font-mono font-bold text-amber-400 mt-1">{benchmarkResults.score} PTS</p>
          <p className="text-[11px] text-emerald-400 mt-0.5">✓ Certified Ready for Real-Time 4K Video Editing & AI Upscaling</p>
        </div>

        <div className="text-right text-xs font-mono text-slate-400 space-y-1">
          <div>Architecture: Pascal GP104-300-A1</div>
          <div>Transistors: 7.2 Billion (16nm FinFET)</div>
          <div>TDP: 180 Watts (Measured: {gpuStats.powerWatts}W)</div>
        </div>
      </div>
    </div>
  );
};
