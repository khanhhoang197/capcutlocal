export type MediaType = 'video' | 'audio' | 'image' | 'text';

export type TextColorEffect = 
  | 'none' 
  | 'rainbow_flash' 
  | 'rainbow_wave' 
  | 'disco_strobe' 
  | 'cyberpunk_glow' 
  | 'fire_pulse' 
  | 'gold_luxury'
  | 'hologram_neon';

export interface MediaAsset {
  id: string;
  name: string;
  type: MediaType;
  duration: number; // in seconds
  url: string;
  thumbnailUrl?: string;
  resolution?: { width: number; height: number };
  fps?: number;
  codec?: string;
  bitrate?: string;
  sizeBytes?: number;
  cudaDecoded?: boolean;
  isAiUpscaled?: boolean;
  aiUpscaleMethod?: 'ffmpeg_cuda' | 'realesrgan_cuda';
}

export interface TimelineClip {
  id: string;
  assetId: string;
  trackId: string;
  startTime: number; // Start time on the timeline (seconds)
  duration: number; // Duration on timeline (seconds)
  sourceOffset: number; // Trim in-point from source (seconds)
  sourceDuration: number; // Original segment length
  type: MediaType;
  name: string;
  
  // Transform & Visual Properties (Hỗ trợ Free-Size Scale tự do toàn bộ Element)
  scale: number; // 0.1 to 4.0 (Master uniform scale)
  scaleX?: number; // 0.1 to 4.0 (Free size horizontal scale)
  scaleY?: number; // 0.1 to 4.0 (Free size vertical scale)
  freeWidth?: number; // Custom pixel / base width
  freeHeight?: number; // Custom pixel / base height
  lockAspectRatio?: boolean; // Khóa / Mở khóa tỷ lệ khi scale
  flipH?: boolean; // Lật gương ngang
  flipV?: boolean; // Lật gương dọc
  positionX: number; // -100 to 100%
  positionY: number; // -100 to 100%
  rotation: number; // -180 to 180 deg
  opacity: number; // 0 to 1
  speed: number; // 0.1 to 10.0
  
  // Color & CUDA eq filters
  brightness: number; // -100 to 100 (0 default)
  contrast: number; // 0.5 to 2.0 (1.0 default)
  saturation: number; // 0.0 to 3.0 (1.0 default)
  temperature: number; // -50 to 50
  tint: number; // -50 to 50
  sharpness: number; // 0 to 100
  
  // GPU Shaders / Visual Effects
  shaderEffect?: 'none' | 'glow' | 'cyberpunk' | 'vhs' | 'chromatic' | 'vignette' | 'cinema_lut';
  
  // Audio Properties
  volume: number; // 0 to 200%
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  muted: boolean;
  
  // Text & Subtitle Specific
  textContent?: string;
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadow?: boolean;
  backgroundColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  textEffect?: TextColorEffect;
  
  // Masking & Subtitle Cover Layer (Lớp che phụ đề cũ)
  isMaskOverlay?: boolean;
  maskColor?: string;
  maskOpacity?: number; // 0 to 1
  maskBlur?: number; // px
  maskWidthPercent?: number; // 10 to 100%
  maskHeightPercent?: number; // 5 to 50%
  
  // Translation & Subtitles
  originalSubtitle?: string;
  translatedSubtitle?: string;
  subtitleLanguage?: 'vi' | 'en' | 'bilingual' | 'auto';

  // AI Scene Narration metadata
  isNarrationClip?: boolean;
  isNarrationVoiceover?: boolean;
  narrationSceneId?: string;
  narrationSegmentId?: string;
  narrationScript?: string;
}

export interface TimelineTrack {
  id: string;
  type: MediaType;
  name: string;
  muted: boolean;
  locked: boolean;
  solo: boolean;
  volume: number;
  color: string;
}

export interface SubtitleSegment {
  id: string;
  startTime: number;
  endTime: number;
  textVi: string;
  textEn: string;
  speaker?: string;
}

// ==========================================
// AI SCENE NARRATION & COMMENTARY TYPES
// ==========================================
export type NarrationStyle = 
  | 'cinema_review'       // Review phim / Kể chuyện kịch tính
  | 'esport_reaction'     // Bình luận viên Esport / Gaming / Hành động
  | 'viewer_reaction'     // Người xem thực tế / Cảm thán & Nhận xét
  | 'documentary'         // Phim tài liệu / Khám phá khoa học
  | 'tiktok_short'        // Tóm tắt nhanh TikTok / Viral Storyteller
  | 'humorous_comedy';    // Hài hước / Châm biếm hóm hỉnh

export type NarrationLanguage = 'vi' | 'en' | 'ja' | 'ko' | 'zh';

export interface SceneNarrationSegment {
  id: string;
  startTime: number;
  endTime: number;
  thumbnail?: string;
  sceneTitle: string;
  visualAction: string; // Miêu tả hành động của nhân vật trong khung hình (Góc nhìn thứ 3)
  exclamation: string;  // Câu cảm thán / biểu cảm (vd: "Trời đất ơi!", "Quá kinh ngạc!", "Look at that!")
  narrationScript: string; // Đoạn lời thoại thuyết minh hoàn chỉnh
  detectedMood: 'suspense' | 'action' | 'humor' | 'amazed' | 'dramatic' | 'calm';
  voiceId: string;
  audioDuration: number;
  isCustomized?: boolean;
}

export interface NarrationVoiceProfile {
  id: string;
  name: string;
  language: NarrationLanguage;
  gender: 'male' | 'female';
  tone: string;
  recommendedStyle: NarrationStyle;
}

export interface GpuStats {
  gpuName: string;
  driverVersion: string;
  cudaVersion: string;
  vramTotalMB: number;
  vramUsedMB: number;
  gpuUtilization: number; // %
  nvencUtilization: number; // %
  temperatureC: number;
  clockMHz: number;
  cudaCores: number;
  powerWatts: number;
  isCudaActive: boolean;
}

export interface NvencExportConfig {
  filename: string;
  format: 'mp4' | 'mov' | 'mkv';
  codec: 'h264_nvenc' | 'hevc_nvenc';
  preset: 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6' | 'p7' | 'hq' | 'llhq';
  rateControl: 'cbr' | 'vbr' | 'cqp';
  bitrateMbps: number;
  maxBitrateMbps: number;
  cqpValue: number;
  resolution: { label: string; width: number; height: number };
  fps: number;
  audioCodec: 'aac' | 'mp3' | 'opus';
  audioBitrateKbps: number;
  hardwareAccel: 'cuda';
  scaleFilter: 'scale_cuda_lanczos' | 'scale_cuda_bicubic' | 'scale_cuda_bilinear';
  yadifDeinterlace: boolean;
  spatialAq: boolean;
  temporalAq: boolean;
}

export interface RealEsrganConfig {
  model: 'realesr-animevideov3' | 'realesrgan-x4plus' | 'realesrnet-x4plus';
  scale: 2 | 4;
  tileSize: number;
  denoiseStrength: number;
  ttaMode: boolean;
  gpuId: number;
  outputFormat: 'mp4' | 'mkv' | 'png_seq';
}
