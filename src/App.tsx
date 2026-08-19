import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MediaPool } from './components/MediaPool';
import { PreviewPlayer } from './components/PreviewPlayer';
import { Timeline } from './components/Timeline';
import { Inspector } from './components/Inspector';
import { ExportModal } from './components/ExportModal';
import { AiUpscaleModal } from './components/AiUpscaleModal';
import { DesktopCodeExplorer } from './components/DesktopCodeExplorer';
import { GpuBenchmarkModal } from './components/GpuBenchmarkModal';
import { SubtitleStudioModal } from './components/SubtitleStudioModal';
import { SceneNarrationModal } from './components/SceneNarrationModal';
import { VideoDownloaderModal } from './components/VideoDownloaderModal';
import { SocialPublishModal } from './components/SocialPublishModal';

import {
  MediaAsset,
  TimelineClip,
  TimelineTrack,
  GpuStats,
  TextColorEffect,
  SceneNarrationSegment
} from './types/editor';

import {
  INITIAL_TRACKS,
  SAMPLE_ASSETS,
  INITIAL_CLIPS
} from './data/sampleMedia';

import { resolveNonOverlappingClips } from './utils/timelineUtils';

export default function App() {
  // Navigation View State
  const [activeTab, setActiveTab] = useState<'editor' | 'ai_upscale' | 'desktop_code' | 'benchmark'>('editor');

  // Media, Tracks & Clips State
  const [assets, setAssets] = useState<MediaAsset[]>(SAMPLE_ASSETS);
  const [tracks, setTracks] = useState<TimelineTrack[]>(INITIAL_TRACKS);
  const [clips, setClips] = useState<TimelineClip[]>(() => resolveNonOverlappingClips(INITIAL_CLIPS));
  const [activeClipId, setActiveClipId] = useState<string | null>('clip-1');

  // Playback & Time State
  const [currentTime, setCurrentTime] = useState<number>(2.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '21:9'>('16:9');

  // Modals
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showAiUpscaleModal, setShowAiUpscaleModal] = useState<boolean>(false);
  const [showSubtitleStudioModal, setShowSubtitleStudioModal] = useState<boolean>(false);
  const [showSceneNarrationModal, setShowSceneNarrationModal] = useState<boolean>(false);
  const [showVideoDownloaderModal, setShowVideoDownloaderModal] = useState<boolean>(false);
  const [showSocialPublishModal, setShowSocialPublishModal] = useState<boolean>(false);

  // Simulated / Real-Time NVIDIA GTX 1070 Ti Telemetry
  const [gpuStats, setGpuStats] = useState<GpuStats>({
    gpuName: 'NVIDIA GeForce GTX 1070 Ti',
    driverVersion: '552.22 (Game Ready)',
    cudaVersion: '12.4',
    vramTotalMB: 8192,
    vramUsedMB: 2840,
    gpuUtilization: 42,
    nvencUtilization: 68,
    temperatureC: 56,
    clockMHz: 1683,
    cudaCores: 2432,
    powerWatts: 142,
    isCudaActive: true
  });

  // Calculate total timeline duration
  const totalDuration = clips.length > 0
    ? Math.max(12, Math.max(...clips.map((c) => c.startTime + c.duration)))
    : 12;

  // Selected clip object
  const activeClip = clips.find((c) => c.id === activeClipId) || null;

  // Real-time playback loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTimestamp = performance.now();

    const updatePlayhead = (timestamp: number) => {
      const delta = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      if (isPlaying) {
        setCurrentTime((prev) => {
          const next = prev + delta;
          if (next >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }

      animationFrameId = requestAnimationFrame(updatePlayhead);
    };

    animationFrameId = requestAnimationFrame(updatePlayhead);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, totalDuration]);

  // Handle adding new media assets
  const handleAddAsset = (asset: MediaAsset) => {
    setAssets((prev) => [asset, ...prev]);
  };

  // Add clip to timeline with intelligent track placement
  const handleAddClipToTimeline = (
    asset: MediaAsset,
    trackTypeOverride?: 'video' | 'audio' | 'text' | 'image'
  ) => {
    const targetType = trackTypeOverride || (asset.type === 'video' ? 'video' : asset.type === 'audio' ? 'audio' : 'video');
    const targetTrack = tracks.find((t) => t.type === targetType) || tracks[0];

    const newClip: TimelineClip = {
      id: `clip-${Date.now()}`,
      assetId: asset.id,
      trackId: targetTrack.id,
      name: asset.name,
      type: asset.type,
      startTime: currentTime,
      duration: Math.min(asset.duration, 10.0),
      sourceOffset: 0,
      sourceDuration: Math.min(asset.duration, 10.0),
      scale: 1.0,
      positionX: 0,
      positionY: 0,
      rotation: 0,
      opacity: 1.0,
      speed: 1.0,
      brightness: 0,
      contrast: 1.0,
      saturation: 1.0,
      temperature: 0,
      tint: 0,
      sharpness: 0,
      volume: 100,
      fadeIn: 0,
      fadeOut: 0,
      muted: false,
      shaderEffect: 'none'
    };

    setClips((prev) => resolveNonOverlappingClips([...prev, newClip], newClip.id));
    setActiveClipId(newClip.id);
  };

  // Add Text Clip (with optional 7-color rainbow effects)
  const handleAddTextClip = (text: string, stylePreset?: any, effect?: TextColorEffect) => {
    const textTrack = tracks.find((t) => t.type === 'text') || tracks[0];
    const newClip: TimelineClip = {
      id: `text-clip-${Date.now()}`,
      assetId: `text-${Date.now()}`,
      trackId: textTrack.id,
      name: `Text: ${text.slice(0, 18)}...`,
      type: 'text',
      startTime: currentTime,
      duration: 4.0,
      sourceOffset: 0,
      sourceDuration: 4.0,
      scale: 1.0,
      positionX: 0,
      positionY: 30,
      rotation: 0,
      opacity: 1.0,
      speed: 1.0,
      brightness: 0,
      contrast: 1.0,
      saturation: 1.0,
      temperature: 0,
      tint: 0,
      sharpness: 0,
      volume: 100,
      fadeIn: 0.2,
      fadeOut: 0.2,
      muted: false,
      textContent: text,
      fontSize: 34,
      fontFamily: 'Plus Jakarta Sans',
      textColor: stylePreset?.color || '#38bdf8',
      strokeColor: stylePreset?.stroke || '#0369a1',
      strokeWidth: 2,
      shadow: true,
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      textAlign: 'center',
      textEffect: effect
    };

    setClips((prev) => resolveNonOverlappingClips([...prev, newClip], newClip.id));
    setActiveClipId(newClip.id);
  };

  // Add Mask Cover (Lớp che phụ đề cũ)
  const handleAddMaskCover = (config?: {
    positionY?: number;
    maskOpacity?: number;
    maskBlur?: number;
    maskWidth?: number;
    maskHeight?: number;
    maskColor?: string;
  }) => {
    const targetTrack = tracks.find((t) => t.type === 'video') || tracks[0];
    const newMaskClip: TimelineClip = {
      id: `mask-clip-${Date.now()}`,
      assetId: `mask-${Date.now()}`,
      trackId: targetTrack.id,
      name: 'Mask Backdrop (Che chữ cũ)',
      type: 'text',
      isMaskOverlay: true,
      startTime: currentTime,
      duration: 8.0,
      sourceOffset: 0,
      sourceDuration: 8.0,
      scale: 1.0,
      positionX: 0,
      positionY: config?.positionY !== undefined ? config.positionY : 72,
      rotation: 0,
      opacity: 1.0,
      speed: 1.0,
      brightness: 0,
      contrast: 1.0,
      saturation: 1.0,
      temperature: 0,
      tint: 0,
      sharpness: 0,
      volume: 100,
      fadeIn: 0,
      fadeOut: 0,
      muted: true,
      maskColor: config?.maskColor || '#000000',
      maskOpacity: config?.maskOpacity !== undefined ? config.maskOpacity : 0.85,
      maskBlur: config?.maskBlur !== undefined ? config.maskBlur : 4,
      maskWidthPercent: config?.maskWidth || 85,
      maskHeightPercent: config?.maskHeight || 14
    };

    setClips((prev) => resolveNonOverlappingClips([...prev, newMaskClip], newMaskClip.id));
    setActiveClipId(newMaskClip.id);
  };

  // Add batch subtitles from SubtitleStudio
  const handleAddSubtitlesToTimeline = (
    subtitles: { text: string; startTime: number; duration: number; textEffect?: TextColorEffect }[],
    createMaskCover: boolean
  ) => {
    const textTrack = tracks.find((t) => t.type === 'text') || tracks[0];
    const newClipsList: TimelineClip[] = [];

    // Optional: Add Mask Cover along duration
    if (createMaskCover && subtitles.length > 0) {
      const minStart = subtitles[0].startTime;
      const maxEnd = subtitles[subtitles.length - 1].startTime + subtitles[subtitles.length - 1].duration;
      const maskTrack = tracks.find((t) => t.type === 'video') || tracks[0];

      newClipsList.push({
        id: `mask-sub-cover-${Date.now()}`,
        assetId: `mask-cover`,
        trackId: maskTrack.id,
        name: 'Subtitle Backdrop Mask',
        type: 'text',
        isMaskOverlay: true,
        startTime: minStart,
        duration: maxEnd - minStart,
        sourceOffset: 0,
        sourceDuration: maxEnd - minStart,
        scale: 1.0,
        positionX: 0,
        positionY: 72,
        rotation: 0,
        opacity: 1.0,
        speed: 1.0,
        brightness: 0,
        contrast: 1.0,
        saturation: 1.0,
        temperature: 0,
        tint: 0,
        sharpness: 0,
        volume: 100,
        fadeIn: 0,
        fadeOut: 0,
        muted: true,
        maskColor: '#000000',
        maskOpacity: 0.85,
        maskBlur: 4,
        maskWidthPercent: 88,
        maskHeightPercent: 15
      });
    }

    // Add subtitle text clips
    subtitles.forEach((s, idx) => {
      newClipsList.push({
        id: `sub-clip-${Date.now()}-${idx}`,
        assetId: `sub-${idx}`,
        trackId: textTrack.id,
        name: `Sub: ${s.text.slice(0, 15)}...`,
        type: 'text',
        startTime: s.startTime,
        duration: s.duration,
        sourceOffset: 0,
        sourceDuration: s.duration,
        scale: 1.0,
        positionX: 0,
        positionY: 72,
        rotation: 0,
        opacity: 1.0,
        speed: 1.0,
        brightness: 0,
        contrast: 1.0,
        saturation: 1.0,
        temperature: 0,
        tint: 0,
        sharpness: 0,
        volume: 100,
        fadeIn: 0.1,
        fadeOut: 0.1,
        muted: false,
        textContent: s.text,
        fontSize: 28,
        fontFamily: 'Plus Jakarta Sans',
        textColor: '#38bdf8',
        strokeColor: '#000000',
        strokeWidth: 2,
        shadow: true,
        backgroundColor: 'transparent',
        textAlign: 'center',
        textEffect: s.textEffect || 'rainbow_flash'
      });
    });

    setClips((prev) => resolveNonOverlappingClips([...prev, ...newClipsList]));
  };

  // Add AI Scene Narration & Commentary to Timeline (Audio, Subtitles, Mask Cover)
  const handleAddNarrationToTimeline = (
    segments: SceneNarrationSegment[],
    options: {
      createAudioClips: boolean;
      createSubtitleClips: boolean;
      createMaskCover: boolean;
      textEffect: TextColorEffect;
    }
  ) => {
    if (segments.length === 0) return;

    const audioTrack = tracks.find((t) => t.type === 'audio') || tracks[0];
    const textTrack = tracks.find((t) => t.type === 'text') || tracks[0];
    const videoTrack = tracks.find((t) => t.type === 'video') || tracks[0];

    const newClipsList: TimelineClip[] = [];
    const minStart = segments[0].startTime;
    const maxEnd = segments[segments.length - 1].endTime;

    // 1. Optional Mask Cover Backdrop
    if (options.createMaskCover) {
      newClipsList.push({
        id: `mask-narration-${Date.now()}`,
        assetId: 'mask-narration',
        trackId: videoTrack.id,
        name: 'Scene Narration Backdrop Mask',
        type: 'text',
        isMaskOverlay: true,
        startTime: minStart,
        duration: Math.max(2, maxEnd - minStart),
        sourceOffset: 0,
        sourceDuration: Math.max(2, maxEnd - minStart),
        scale: 1.0,
        positionX: 0,
        positionY: 72,
        rotation: 0,
        opacity: 1.0,
        speed: 1.0,
        brightness: 0,
        contrast: 1.0,
        saturation: 1.0,
        temperature: 0,
        tint: 0,
        sharpness: 0,
        volume: 100,
        fadeIn: 0,
        fadeOut: 0,
        muted: true,
        maskColor: '#000000',
        maskOpacity: 0.85,
        maskBlur: 4,
        maskWidthPercent: 88,
        maskHeightPercent: 15
      });
    }

    // 2. Audio Voiceover Clips & Subtitle Clips for each scene segment
    segments.forEach((seg, idx) => {
      const segDuration = Math.max(1.5, seg.endTime - seg.startTime);

      // Audio Clip
      if (options.createAudioClips) {
        newClipsList.push({
          id: `narration-voice-${Date.now()}-${idx}`,
          assetId: `voice-${seg.id}`,
          trackId: audioTrack.id,
          name: `Voice: ${seg.sceneTitle}`,
          type: 'audio',
          startTime: seg.startTime,
          duration: segDuration,
          sourceOffset: 0,
          sourceDuration: segDuration,
          scale: 1,
          positionX: 0,
          positionY: 0,
          rotation: 0,
          opacity: 1,
          speed: 1.0,
          brightness: 0,
          contrast: 1,
          saturation: 1,
          temperature: 0,
          tint: 0,
          sharpness: 0,
          volume: 120,
          fadeIn: 0.1,
          fadeOut: 0.15,
          muted: false,
          isNarrationVoiceover: true,
          narrationSegmentId: seg.id,
          narrationScript: seg.narrationScript
        });
      }

      // Subtitle Clip
      if (options.createSubtitleClips) {
        newClipsList.push({
          id: `narration-sub-${Date.now()}-${idx}`,
          assetId: `sub-${seg.id}`,
          trackId: textTrack.id,
          name: `Sub: ${seg.sceneTitle}`,
          type: 'text',
          startTime: seg.startTime,
          duration: segDuration,
          sourceOffset: 0,
          sourceDuration: segDuration,
          scale: 1.0,
          positionX: 0,
          positionY: 72,
          rotation: 0,
          opacity: 1.0,
          speed: 1.0,
          brightness: 0,
          contrast: 1.0,
          saturation: 1.0,
          temperature: 0,
          tint: 0,
          sharpness: 0,
          volume: 100,
          fadeIn: 0.1,
          fadeOut: 0.1,
          muted: false,
          textContent: seg.narrationScript,
          fontSize: 26,
          fontFamily: 'Plus Jakarta Sans',
          textColor: '#38bdf8',
          strokeColor: '#000000',
          strokeWidth: 2,
          shadow: true,
          backgroundColor: 'transparent',
          textAlign: 'center',
          textEffect: options.textEffect
        });
      }
    });

    setClips((prev) => resolveNonOverlappingClips([...prev, ...newClipsList]));
  };

  const handleAddTtsClip = (text: string, duration: number) => {
    const audioTrack = tracks.find((t) => t.type === 'audio') || tracks[0];
    const newClip: TimelineClip = {
      id: `tts-clip-${Date.now()}`,
      assetId: `tts-${Date.now()}`,
      trackId: audioTrack.id,
      name: `Voiceover: ${text.slice(0, 20)}...`,
      type: 'audio',
      startTime: currentTime,
      duration: duration,
      sourceOffset: 0,
      sourceDuration: duration,
      scale: 1,
      positionX: 0,
      positionY: 0,
      rotation: 0,
      opacity: 1,
      speed: 1.0,
      brightness: 0,
      contrast: 1,
      saturation: 1,
      temperature: 0,
      tint: 0,
      sharpness: 0,
      volume: 120,
      fadeIn: 0.1,
      fadeOut: 0.2,
      muted: false
    };

    setClips((prev) => resolveNonOverlappingClips([...prev, newClip], newClip.id));
    setActiveClipId(newClip.id);
  };

  const handleUpdateClip = (updated: TimelineClip) => {
    setClips((prev) => {
      const updatedList = prev.map((c) => (c.id === updated.id ? updated : c));
      return resolveNonOverlappingClips(updatedList, updated.id);
    });
  };

  const handleSplitClip = (clipId: string, splitTime: number) => {
    const targetClip = clips.find((c) => c.id === clipId);
    if (!targetClip) return;

    if (splitTime <= targetClip.startTime || splitTime >= targetClip.startTime + targetClip.duration) {
      return;
    }

    const firstDuration = splitTime - targetClip.startTime;
    const secondDuration = targetClip.duration - firstDuration;

    const firstClip: TimelineClip = {
      ...targetClip,
      duration: firstDuration
    };

    const secondClip: TimelineClip = {
      ...targetClip,
      id: `clip-split-${Date.now()}`,
      startTime: splitTime,
      duration: secondDuration,
      sourceOffset: targetClip.sourceOffset + firstDuration * targetClip.speed
    };

    setClips((prev) => {
      const list = prev.map((c) => (c.id === clipId ? firstClip : c)).concat(secondClip);
      return resolveNonOverlappingClips(list, secondClip.id);
    });
    setActiveClipId(secondClip.id);
  };

  const handleDeleteClip = (clipId: string) => {
    setClips((prev) => prev.filter((c) => c.id !== clipId));
    if (activeClipId === clipId) setActiveClipId(null);
  };

  const handleDuplicateClip = (clipId: string) => {
    const targetClip = clips.find((c) => c.id === clipId);
    if (!targetClip) return;

    const duplicated: TimelineClip = {
      ...targetClip,
      id: `clip-dup-${Date.now()}`,
      name: `${targetClip.name} (Copy)`,
      startTime: targetClip.startTime + targetClip.duration + 0.1
    };

    setClips((prev) => resolveNonOverlappingClips([...prev, duplicated], duplicated.id));
    setActiveClipId(duplicated.id);
  };

  const handleApplyShaderEffect = (
    effect: 'none' | 'glow' | 'cyberpunk' | 'vhs' | 'chromatic' | 'vignette' | 'cinema_lut'
  ) => {
    if (!activeClipId) return;
    setClips((prev) =>
      prev.map((c) => (c.id === activeClipId ? { ...c, shaderEffect: effect } : c))
    );
  };

  const handleToggleTrackMute = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, muted: !t.muted } : t))
    );
  };

  const handleToggleTrackLock = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, locked: !t.locked } : t))
    );
  };

  const handleAddTrack = (type: any, name: string, color: string) => {
    const newTrack: TimelineTrack = {
      id: `track-${Date.now()}`,
      type,
      name,
      muted: false,
      locked: false,
      solo: false,
      volume: 100,
      color
    };
    setTracks((prev) => [...prev, newTrack]);
  };

  const handleDeleteTrack = (trackId: string) => {
    setTracks((prev) => prev.filter((t) => t.id !== trackId));
    setClips((prev) => prev.filter((c) => c.trackId !== trackId));
  };

  const handleMoveTrack = (trackId: string, direction: 'up' | 'down') => {
    setTracks((prev) => {
      const idx = prev.findIndex((t) => t.id === trackId);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.length - 1) return prev;

      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      const copy = [...prev];
      const [removed] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, removed);
      return copy;
    });
  };

  return (
    <div id="app-root" className="flex flex-col h-screen w-screen bg-[#0b0e14] text-slate-100 overflow-hidden select-none">
      {/* Header with NVIDIA GTX 1070 Ti Telemetry */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        gpuStats={gpuStats}
        onOpenExport={() => setShowExportModal(true)}
        onOpenAiUpscale={() => setShowAiUpscaleModal(true)}
        onOpenSceneNarration={() => setShowSceneNarrationModal(true)}
        onOpenDownloader={() => setShowVideoDownloaderModal(true)}
        onOpenSocialPublish={() => setShowSocialPublishModal(true)}
      />

      {/* Viewport Router */}
      {activeTab === 'editor' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Upper Studio Area: Media Pool | Preview Player | Inspector */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Left: Media Pool (Assets, Effects, Subtitles, TTS) */}
            <MediaPool
              assets={assets}
              onAddAsset={handleAddAsset}
              onAddClipToTimeline={handleAddClipToTimeline}
              onApplyShaderEffect={handleApplyShaderEffect}
              onAddTextClip={handleAddTextClip}
              onAddTtsClip={handleAddTtsClip}
              onOpenSubtitleStudio={() => setShowSubtitleStudioModal(true)}
              onOpenSceneNarration={() => setShowSceneNarrationModal(true)}
              onOpenDownloader={() => setShowVideoDownloaderModal(true)}
              onAddMaskCover={handleAddMaskCover}
            />

            {/* Center: WebGL Hardware GPU Player with Layer Order */}
            <PreviewPlayer
              currentTime={currentTime}
              totalDuration={totalDuration}
              isPlaying={isPlaying}
              onPlayPause={() => setIsPlaying((p) => !p)}
              onSeek={(t) => setCurrentTime(t)}
              clips={clips}
              tracks={tracks}
              activeClip={activeClip}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              onSelectClip={(id) => setActiveClipId(id)}
              onUpdateClip={handleUpdateClip}
              onDeleteClip={handleDeleteClip}
              onDuplicateClip={handleDuplicateClip}
              onOpenSubtitleStudio={() => setShowSubtitleStudioModal(true)}
              onOpenSceneNarration={() => setShowSceneNarrationModal(true)}
            />

            {/* Right: Property, Colors & Text Rainbow Inspector */}
            <Inspector
              clip={activeClip}
              onUpdateClip={handleUpdateClip}
              onOpenAiUpscale={() => setShowAiUpscaleModal(true)}
              onOpenSubtitleStudio={() => setShowSubtitleStudioModal(true)}
              onOpenSceneNarration={() => setShowSceneNarrationModal(true)}
            />
          </div>

          {/* Lower Studio Area: Multi-Track Non-Overlapping Timeline */}
          <Timeline
            tracks={tracks}
            clips={clips}
            activeClipId={activeClipId}
            currentTime={currentTime}
            totalDuration={totalDuration}
            onSelectClip={(id) => setActiveClipId(id)}
            onUpdateClip={handleUpdateClip}
            onSplitClip={handleSplitClip}
            onDeleteClip={handleDeleteClip}
            onDuplicateClip={handleDuplicateClip}
            onSeek={(t) => setCurrentTime(t)}
            onToggleTrackMute={handleToggleTrackMute}
            onToggleTrackLock={handleToggleTrackLock}
            onAddTrack={handleAddTrack}
            onDeleteTrack={handleDeleteTrack}
            onMoveTrack={handleMoveTrack}
          />
        </div>
      )}

      {/* Tab: Real-ESRGAN AI Super-Resolution Studio */}
      {activeTab === 'ai_upscale' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <AiUpscaleModal
            isOpen={true}
            onClose={() => setActiveTab('editor')}
            gpuStats={gpuStats}
          />
        </div>
      )}

      {/* Tab: Desktop Electron & CUDA Code Explorer */}
      {activeTab === 'desktop_code' && (
        <DesktopCodeExplorer />
      )}

      {/* Tab: GPU Benchmark & Stress Test */}
      {activeTab === 'benchmark' && (
        <GpuBenchmarkModal gpuStats={gpuStats} />
      )}

      {/* Export NVENC Modal */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        clips={clips}
        tracks={tracks}
        gpuStats={gpuStats}
        onOpenSocialPublish={() => setShowSocialPublishModal(true)}
      />

      {/* AI Upscale Modal (when triggered via Quick Action) */}
      <AiUpscaleModal
        isOpen={showAiUpscaleModal}
        onClose={() => setShowAiUpscaleModal(false)}
        gpuStats={gpuStats}
      />

      {/* AI Subtitle Studio Modal (STT, Translate, Mask Cover) */}
      <SubtitleStudioModal
        isOpen={showSubtitleStudioModal}
        onClose={() => setShowSubtitleStudioModal(false)}
        onAddSubtitlesToTimeline={handleAddSubtitlesToTimeline}
        onAddMaskOverlay={(config) => handleAddMaskCover(config)}
        currentTime={currentTime}
        totalDuration={totalDuration}
      />

      {/* AI Scene Narration Studio Modal (Thuyết minh tự động theo cảnh, góc nhìn thứ 3) */}
      <SceneNarrationModal
        isOpen={showSceneNarrationModal}
        onClose={() => setShowSceneNarrationModal(false)}
        currentTime={currentTime}
        totalDuration={totalDuration}
        gpuStats={gpuStats}
        onAddNarrationToTimeline={handleAddNarrationToTimeline}
      />

      {/* Video Downloader Modal (Tải video tự động qua Link & gán Cookie) */}
      <VideoDownloaderModal
        isOpen={showVideoDownloaderModal}
        onClose={() => setShowVideoDownloaderModal(false)}
        onAddAsset={handleAddAsset}
        onAddClipToTimeline={handleAddClipToTimeline}
        onOpenSceneNarration={() => setShowSceneNarrationModal(true)}
      />

      {/* Multi-Platform Auto Publisher (Facebook 9:16, YouTube 16:9, TikTok 9:16) */}
      <SocialPublishModal
        isOpen={showSocialPublishModal}
        onClose={() => setShowSocialPublishModal(false)}
        clips={clips}
        tracks={tracks}
        gpuStats={gpuStats}
      />
    </div>
  );
}
