import React, { useState } from 'react';
import {
  FolderCode,
  FileCode,
  Copy,
  CheckCircle2,
  Download,
  Terminal,
  ShieldCheck,
  Zap,
  Play,
  Package,
  Layers,
  Sparkles,
  HardDrive,
  Cpu,
  Monitor
} from 'lucide-react';
import { DESKTOP_FILES, DesktopCodeFile } from '../desktop-files/codeRepository';

export const DesktopCodeExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<DesktopCodeFile>(DESKTOP_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);
  const [buildTab, setBuildTab] = useState<'files' | 'installer_guide' | 'architecture'>('installer_guide');

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCommand(cmd);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([selectedFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download complete project package script
  const handleDownloadCompleteSetup = () => {
    const readmeContent = `# CapCut GPU Desktop - NVIDIA GTX 1070 Ti Studio
## Hướng dẫn Build Desktop App (.exe cho Windows 64-bit)

### Bước 1: Yêu cầu môi trường
- Hệ điều hành: Windows 10/11 64-bit
- Card đồ họa: NVIDIA GeForce GTX 1070 Ti (Driver Game Ready / Studio 551.86+)
- Đã cài đặt Node.js LTS (v20 hoặc v22) từ https://nodejs.org

### Bước 2: Cài đặt Dependencies
Mở Terminal hoặc Command Prompt tại thư mục dự án và chạy:
\`\`\`bash
npm install
\`\`\`

### Bước 3: Chạy ứng dụng Desktop Offline (Dev Mode)
\`\`\`bash
npm run electron:dev
\`\`\`

### Bước 4: Build thành File Cài Đặt Windows (.exe & Portable)
\`\`\`bash
npm run build:desktop
\`\`\`
Hoặc nhấp đúp chạy file \`build-windows-exe.bat\`.

Sau khi build xong, file cài đặt sẽ nằm trong thư mục \`/release\`:
- \`CapCut GPU Studio Setup 1.0.0.exe\` (Bộ cài đặt Windows)
- \`CapCut GPU Studio 1.0.0.exe\` (Bản Portable chạy ngay)
`;

    const blob = new Blob([readmeContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HUONG_DAN_BUILD_DESKTOP_EXE.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="desktop-code-explorer" className="flex-1 bg-[#0b0e14] flex flex-col select-none overflow-hidden p-4">
      {/* Top Bar Header */}
      <div className="bg-[#10141e] border border-[#1f2738] rounded-xl px-4 py-3 mb-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-violet-600/20 text-violet-400 border border-violet-500/40 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>Trung Tâm Build Desktop App (.exe) Cho Windows</span>
              <span className="text-[10px] bg-emerald-950/80 text-emerald-400 font-mono px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                Electron 30 + CUDA 12.4 + NVENC v6
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Đóng gói toàn bộ source code thành ứng dụng Desktop độc lập chạy trực tiếp trên GPU NVIDIA GTX 1070 Ti
            </p>
          </div>
        </div>

        {/* Action Tabs & Download Package Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#141926] p-1 rounded-lg border border-[#1f2738]">
            <button
              onClick={() => setBuildTab('installer_guide')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                buildTab === 'installer_guide'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Hướng Dẫn Build .exe
            </button>
            <button
              onClick={() => setBuildTab('files')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                buildTab === 'files'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mã Nguồn Electron ({DESKTOP_FILES.length})
            </button>
            <button
              onClick={() => setBuildTab('architecture')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                buildTab === 'architecture'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Kiến Trúc CUDA Offline
            </button>
          </div>

          <button
            onClick={handleDownloadCompleteSetup}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-violet-600/20 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải File Hướng Dẫn Build .exe</span>
          </button>
        </div>
      </div>

      {/* 1. TAB: HƯỚNG DẪN BUILD .EXE VÀ CÁC LỆNH 1-CLICK */}
      {buildTab === 'installer_guide' && (
        <div className="flex-1 bg-[#10141e] border border-[#1f2738] rounded-xl p-5 overflow-y-auto custom-scrollbar space-y-5">
          {/* Quick Steps Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#141926] p-4 rounded-xl border border-[#1f2738] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                  BƯỚC 1
                </span>
                <Terminal className="w-4 h-4 text-slate-500" />
              </div>
              <h3 className="text-xs font-bold text-slate-100">Cài đặt dependencies</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Tải về máy tính và chạy lệnh cài đặt các thư viện Electron và WebGL.
              </p>
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#232d3f] flex items-center justify-between font-mono text-xs text-cyan-300">
                <span>npm install</span>
                <button
                  onClick={() => handleCopyCommand('npm install')}
                  className="text-slate-400 hover:text-white"
                  title="Copy lệnh"
                >
                  {copiedCommand === 'npm install' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="bg-[#141926] p-4 rounded-xl border border-[#1f2738] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  BƯỚC 2
                </span>
                <Play className="w-4 h-4 text-slate-500" />
              </div>
              <h3 className="text-xs font-bold text-slate-100">Chạy thử nghiệm Desktop</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Mở cửa sổ Electron Desktop với đầy đủ cờ tăng tốc phần cứng GPU GTX 1070 Ti.
              </p>
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#232d3f] flex items-center justify-between font-mono text-xs text-emerald-300">
                <span>npm run electron:dev</span>
                <button
                  onClick={() => handleCopyCommand('npm run electron:dev')}
                  className="text-slate-400 hover:text-white"
                  title="Copy lệnh"
                >
                  {copiedCommand === 'npm run electron:dev' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="bg-[#141926] p-4 rounded-xl border border-violet-500/40 bg-gradient-to-b from-[#141926] to-[#1c142e]/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-violet-300 bg-violet-950 px-2 py-0.5 rounded border border-violet-500/40">
                  BƯỚC 3 (BUILD .EXE)
                </span>
                <Package className="w-4 h-4 text-violet-400" />
              </div>
              <h3 className="text-xs font-bold text-slate-100">Đóng gói thành file .exe</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Tự động tạo file Setup cài đặt và bản Portable x64 trong thư mục <code className="text-cyan-300">/release</code>.
              </p>
              <div className="bg-[#0b0e14] p-2 rounded-lg border border-[#232d3f] flex items-center justify-between font-mono text-xs text-violet-300">
                <span>npm run build:desktop</span>
                <button
                  onClick={() => handleCopyCommand('npm run build:desktop')}
                  className="text-slate-400 hover:text-white"
                  title="Copy lệnh"
                >
                  {copiedCommand === 'npm run build:desktop' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Windows Batch File Fast Launcher */}
          <div className="bg-[#141926] p-4 rounded-xl border border-[#1f2738] space-y-3">
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2">
              <Monitor className="w-4 h-4 text-cyan-400" />
              <span>Chạy Trực Tiếp Bằng File Batch (Windows 1-Click)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Bạn có thể nhấp đúp trực tiếp vào 2 file batch đi kèm trong mã nguồn mà không cần gõ lệnh:
            </p>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="bg-[#0b0e14] p-3 rounded-lg border border-[#232d3f]">
                <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                  <span>📄 build-windows-exe.bat</span>
                  <span className="text-[10px] text-slate-500 font-normal">Tự build installer .exe</span>
                </div>
                <p className="text-[10px] text-slate-400 font-sans">
                  Tự động kiểm tra Node.js, biên dịch code React 19 và đóng gói Electron Builder ra file Setup.
                </p>
              </div>
              <div className="bg-[#0b0e14] p-3 rounded-lg border border-[#232d3f]">
                <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
                  <span>📄 start-desktop-app.bat</span>
                  <span className="text-[10px] text-slate-500 font-normal">Chạy ngay lập tức</span>
                </div>
                <p className="text-[10px] text-slate-400 font-sans">
                  Mở ứng dụng ở chế độ Desktop offline với GPU Pascal GTX 1070 Ti.
                </p>
              </div>
            </div>
          </div>

          {/* Output Artifacts Info */}
          <div className="bg-[#141926] p-4 rounded-xl border border-[#1f2738] flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-200">Sản phẩm đầu ra sau khi build:</h4>
              <p className="text-[11px] text-slate-400">
                1. <strong>CapCut GPU Studio Setup.exe</strong>: Bộ cài đặt hoàn chỉnh cho Windows 10/11 x64.<br />
                2. <strong>CapCut GPU Studio Portable.exe</strong>: File chạy ngay không cần cài đặt, có thể copy vào USB.
              </p>
            </div>
            <div className="px-3 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-[11px] font-mono font-bold text-right shrink-0">
              ✓ Hỗ trợ Windows 10/11 64-bit<br />
              ✓ NVIDIA CUDA + NVENC Hardware
            </div>
          </div>
        </div>
      )}

      {/* 2. TAB: FILE TREE & SOURCE CODE VIEWER */}
      {buildTab === 'files' && (
        <div className="flex-1 flex gap-3 overflow-hidden">
          {/* Left Sidebar: File Tree */}
          <div className="w-72 bg-[#10141e] border border-[#1f2738] rounded-xl flex flex-col shrink-0 overflow-hidden shadow-sm">
            <div className="p-3 border-b border-[#1f2738] bg-[#141926] text-xs font-bold text-slate-300 flex items-center justify-between">
              <span>PROJECT FILES</span>
              <span className="text-[10px] font-mono text-cyan-400">{DESKTOP_FILES.length} Files</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {DESKTOP_FILES.map((file) => {
                const isSelected = selectedFile.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left p-2 rounded-lg text-xs transition-all flex items-start gap-2 border ${
                      isSelected
                        ? 'bg-violet-600/20 text-violet-300 border-violet-500/40 shadow-sm'
                        : 'text-slate-300 hover:bg-[#192030] border-transparent'
                    }`}
                  >
                    <FileCode className={`w-4 h-4 shrink-0 mt-0.5 ${isSelected ? 'text-violet-400' : 'text-slate-500'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono font-semibold truncate text-[11px]">{file.name}</p>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">{file.path}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-3 bg-[#141926] border-t border-[#1f2738] text-[10px] text-slate-400 space-y-1 font-mono">
              <div className="flex justify-between text-slate-300">
                <span>Target Hardware:</span>
                <span className="text-emerald-400 font-bold">GTX 1070 Ti 8GB</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Acceleration:</span>
                <span className="text-cyan-400">CUDA + NVENC v6</span>
              </div>
            </div>
          </div>

          {/* Right Code Content Viewport */}
          <div className="flex-1 bg-[#10141e] border border-[#1f2738] rounded-xl flex flex-col overflow-hidden shadow-sm">
            {/* File Meta Header */}
            <div className="p-3 border-b border-[#1f2738] bg-[#141926] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-violet-400 bg-violet-950/80 px-2 py-0.5 rounded border border-violet-500/30">
                  {selectedFile.path}
                </span>
                <span className="text-slate-400">• {selectedFile.description}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2.5 py-1 bg-[#1a2130] hover:bg-violet-600 text-slate-200 hover:text-white rounded-md text-xs font-semibold transition-all border border-[#273248]"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Đã Copy!' : 'Copy Code'}</span>
                </button>

                <button
                  onClick={handleDownloadFile}
                  className="flex items-center gap-1 px-2.5 py-1 bg-violet-600 hover:bg-violet-500 text-white rounded-md text-xs font-bold transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải File</span>
                </button>
              </div>
            </div>

            {/* Code Viewer with Line Numbers */}
            <div className="flex-1 overflow-auto p-4 bg-[#080b10] font-mono text-xs text-slate-200 custom-scrollbar leading-relaxed">
              <pre className="select-text whitespace-pre">
                {selectedFile.code}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB: KIẾN TRÚC PHẦN CỨNG CUDA VÀ NVENC */}
      {buildTab === 'architecture' && (
        <div className="flex-1 bg-[#10141e] border border-[#1f2738] rounded-xl p-5 overflow-y-auto custom-scrollbar space-y-4 text-xs">
          <div className="bg-[#141926] p-4 rounded-xl border border-[#1f2738] space-y-3">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>NVIDIA Pascal Architecture & Hardware Engine (GTX 1070 Ti)</span>
            </h3>
            <p className="text-slate-300 leading-relaxed">
              Ứng dụng CapCut GPU Desktop được thiết kế riêng để khai thác 100% năng lực phần cứng của card <strong>NVIDIA GeForce GTX 1070 Ti</strong> (2,432 nhân CUDA, 8GB VRAM GDDR5 băng thông 256.3 GB/s):
            </p>
            <div className="grid grid-cols-3 gap-3 font-mono text-[11px] pt-1">
              <div className="bg-[#0b0e14] p-3 rounded-lg border border-[#232d3f] space-y-1">
                <span className="text-cyan-400 font-bold block">1. CUDA Decode (CUVID)</span>
                <p className="text-slate-400 font-sans text-[10px]">
                  Giải mã video H.264, HEVC, VP9 trực tiếp trong bộ nhớ VRAM, không chiếm dụng CPU.
                </p>
              </div>
              <div className="bg-[#0b0e14] p-3 rounded-lg border border-[#232d3f] space-y-1">
                <span className="text-violet-400 font-bold block">2. Real-ESRGAN AI 4K</span>
                <p className="text-slate-400 font-sans text-[10px]">
                  Nâng cấp độ phân giải từ 720p/1080p lên 4K 60fps thông qua nhân tính toán Tensor & CUDA FP32.
                </p>
              </div>
              <div className="bg-[#0b0e14] p-3 rounded-lg border border-[#232d3f] space-y-1">
                <span className="text-emerald-400 font-bold block">3. NVENC Hardware Encoder</span>
                <p className="text-slate-400 font-sans text-[10px]">
                  Xuất video tốc độ 140+ FPS với bộ mã hóa phần cứng NVENC thế hệ 6 không gây lag máy.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
