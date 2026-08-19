import React, { useRef, useState, useEffect } from 'react';
import {
  Scissors,
  Trash2,
  Copy,
  Magnet,
  Layers,
  ZoomIn,
  ZoomOut,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  Plus,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Zap,
  Film,
  Music,
  Type,
  MoreVertical,
  X
} from 'lucide-react';
import { TimelineClip, TimelineTrack, MediaType } from '../types/editor';

interface TimelineProps {
  tracks: TimelineTrack[];
  clips: TimelineClip[];
  activeClipId: string | null;
  currentTime: number;
  totalDuration: number;
  onSelectClip: (clipId: string | null) => void;
  onUpdateClip: (clip: TimelineClip) => void;
  onSplitClip: (clipId: string, splitTime: number) => void;
  onDeleteClip: (clipId: string) => void;
  onDuplicateClip: (clipId: string) => void;
  onSeek: (time: number) => void;
  onToggleTrackMute: (trackId: string) => void;
  onToggleTrackLock: (trackId: string) => void;
  onAddTrack?: (type: MediaType, name: string, color: string) => void;
  onDeleteTrack?: (trackId: string) => void;
  onMoveTrack?: (trackId: string, direction: 'up' | 'down') => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  tracks,
  clips,
  activeClipId,
  currentTime,
  totalDuration,
  onSelectClip,
  onUpdateClip,
  onSplitClip,
  onDeleteClip,
  onDuplicateClip,
  onSeek,
  onToggleTrackMute,
  onToggleTrackLock,
  onAddTrack,
  onDeleteTrack,
  onMoveTrack
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const tracksContainerRef = useRef<HTMLDivElement>(null);

  const [zoomLevel, setZoomLevel] = useState(40); // Pixels per second (20 to 120)
  const [isSnapping, setIsSnapping] = useState(true);
  const [isScrubbing, setIsScrubbing] = useState(false);

  // Dragging / Trimming / Cross-track dragging state
  const [draggingClipId, setDraggingClipId] = useState<string | null>(null);
  const [trimmingHandle, setTrimmingHandle] = useState<'left' | 'right' | null>(null);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartY, setDragStartY] = useState(0);
  const [initialClipState, setInitialClipState] = useState<TimelineClip | null>(null);
  const [hoveredTrackId, setHoveredTrackId] = useState<string | null>(null);

  // Add Track Modal / Menu state
  const [showAddTrackModal, setShowAddTrackModal] = useState(false);
  const [newTrackType, setNewTrackType] = useState<MediaType>('video');
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackColor, setNewTrackColor] = useState('#06b6d4');

  // Calculate timeline pixel width
  const timelinePixelWidth = Math.max(1200, (totalDuration + 5) * zoomLevel);
  const TRACK_ROW_HEIGHT = 44; // px

  // Handle timeline ruler scrubbing
  const handleTimelineMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left + timelineRef.current.scrollLeft;
    const time = Math.max(0, Math.min(totalDuration, clickX / zoomLevel));
    onSeek(time);
    setIsScrubbing(true);
  };

  // Cross-track & time drag event listener
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isScrubbing && timelineRef.current) {
        const rect = timelineRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left + timelineRef.current.scrollLeft;
        const time = Math.max(0, Math.min(totalDuration, clickX / zoomLevel));
        onSeek(time);
      } else if (draggingClipId && initialClipState) {
        const deltaX = e.clientX - dragStartX;
        const deltaTime = deltaX / zoomLevel;

        if (trimmingHandle === 'left') {
          // Trimming head
          const newStart = Math.max(0, initialClipState.startTime + deltaTime);
          const maxStart = initialClipState.startTime + initialClipState.duration - 0.2;
          const clampedStart = Math.min(newStart, maxStart);
          const newDuration = (initialClipState.startTime + initialClipState.duration) - clampedStart;
          const newOffset = initialClipState.sourceOffset + (clampedStart - initialClipState.startTime);

          onUpdateClip({
            ...initialClipState,
            startTime: clampedStart,
            duration: newDuration,
            sourceOffset: Math.max(0, newOffset)
          });
        } else if (trimmingHandle === 'right') {
          // Trimming tail
          const newDuration = Math.max(0.2, initialClipState.duration + deltaTime);
          onUpdateClip({
            ...initialClipState,
            duration: newDuration
          });
        } else {
          // Moving entire clip horizontally & vertically across tracks
          let newStart = Math.max(0, initialClipState.startTime + deltaTime);

          // Magnetic Snapping
          if (isSnapping) {
            // Snap to playhead
            if (Math.abs(newStart - currentTime) < 0.15) newStart = currentTime;

            // Snap to other clip edges
            for (const other of clips) {
              if (other.id === draggingClipId) continue;
              const otherEnd = other.startTime + other.duration;
              if (Math.abs(newStart - otherEnd) < 0.15) {
                newStart = otherEnd;
                break;
              }
              if (Math.abs((newStart + initialClipState.duration) - other.startTime) < 0.15) {
                newStart = other.startTime - initialClipState.duration;
                break;
              }
            }
          }

          // Calculate Target Track based on cursor Y position
          let targetTrackId = initialClipState.trackId;
          if (tracksContainerRef.current) {
            const containerRect = tracksContainerRef.current.getBoundingClientRect();
            const relativeY = e.clientY - containerRect.top;
            const trackIndex = Math.floor(relativeY / TRACK_ROW_HEIGHT);

            if (trackIndex >= 0 && trackIndex < tracks.length) {
              const hovered = tracks[trackIndex];
              if (!hovered.locked) {
                targetTrackId = hovered.id;
                setHoveredTrackId(hovered.id);
              }
            }
          }

          onUpdateClip({
            ...initialClipState,
            startTime: Math.max(0, newStart),
            trackId: targetTrackId
          });
        }
      }
    };

    const handleMouseUp = () => {
      setIsScrubbing(false);
      setDraggingClipId(null);
      setTrimmingHandle(null);
      setInitialClipState(null);
      setHoveredTrackId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    isScrubbing,
    draggingClipId,
    initialClipState,
    dragStartX,
    dragStartY,
    zoomLevel,
    trimmingHandle,
    isSnapping,
    currentTime,
    totalDuration,
    tracks,
    clips,
    onSeek,
    onUpdateClip
  ]);

  // Keyboard Shortcuts (Split: S, Delete: Del, Duplicate: Ctrl+D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if ((e.key === 's' || e.key === 'S') && activeClipId) {
        onSplitClip(activeClipId, currentTime);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && activeClipId) {
        onDeleteClip(activeClipId);
      } else if (e.ctrlKey && (e.key === 'd' || e.key === 'D') && activeClipId) {
        e.preventDefault();
        onDuplicateClip(activeClipId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeClipId, currentTime, onSplitClip, onDeleteClip, onDuplicateClip]);

  // Start clip drag / trim
  const handleClipDragStart = (
    e: React.MouseEvent,
    clip: TimelineClip,
    handle: 'left' | 'right' | null
  ) => {
    e.stopPropagation();
    onSelectClip(clip.id);
    setDraggingClipId(clip.id);
    setTrimmingHandle(handle);
    setDragStartX(e.clientX);
    setDragStartY(e.clientY);
    setInitialClipState({ ...clip });
    setHoveredTrackId(clip.trackId);
  };

  // Submit Add Track
  const handleCreateTrack = () => {
    if (!onAddTrack) return;
    const name = newTrackName.trim() || `${newTrackType === 'video' ? 'Video' : newTrackType === 'audio' ? 'Audio' : 'Text'} ${tracks.length + 1}`;
    onAddTrack(newTrackType, name, newTrackColor);
    setShowAddTrackModal(false);
    setNewTrackName('');
  };

  // Generate ruler tick marks
  const rulerTicks = [];
  const tickIntervalSec = zoomLevel < 40 ? 5 : zoomLevel < 80 ? 2 : 1;
  const numTicks = Math.ceil((totalDuration + 5) / tickIntervalSec);

  for (let i = 0; i <= numTicks; i++) {
    const timeSec = i * tickIntervalSec;
    const leftPx = timeSec * zoomLevel;
    const mins = Math.floor(timeSec / 60);
    const secs = timeSec % 60;
    const label = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    rulerTicks.push(
      <div
        key={i}
        style={{ left: `${leftPx}px` }}
        className="absolute top-0 bottom-0 flex flex-col justify-between border-l border-slate-700 pointer-events-none pl-1"
      >
        <span className="text-[10px] font-mono text-slate-400 font-semibold">{label}</span>
        <div className="h-1.5 w-px bg-slate-600 mb-0.5" />
      </div>
    );
  }

  return (
    <div id="timeline-container" className="h-80 bg-[#10141e] border-t border-[#232936] flex flex-col select-none shrink-0 relative">
      {/* Timeline Action Toolbar */}
      <div className="h-10 bg-[#141926] border-b border-[#232936] px-3 flex items-center justify-between text-xs">
        {/* Left Editing Tools */}
        <div className="flex items-center gap-1">
          <button
            id="btn-timeline-split"
            onClick={() => activeClipId && onSplitClip(activeClipId, currentTime)}
            disabled={!activeClipId}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all ${
              activeClipId
                ? 'bg-[#1f2738] hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-500 cursor-not-allowed'
            }`}
            title="Split Clip at Playhead (Shortcut: S / Ctrl+B)"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Split (S)</span>
          </button>

          <button
            id="btn-timeline-delete"
            onClick={() => activeClipId && onDeleteClip(activeClipId)}
            disabled={!activeClipId}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
              activeClipId
                ? 'bg-[#1f2738] hover:bg-rose-500/20 text-rose-400 border border-rose-500/30'
                : 'text-slate-500 cursor-not-allowed'
            }`}
            title="Delete Selected Clip (Shortcut: Delete)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            id="btn-timeline-duplicate"
            onClick={() => activeClipId && onDuplicateClip(activeClipId)}
            disabled={!activeClipId}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all ${
              activeClipId
                ? 'bg-[#1f2738] hover:bg-violet-500/20 text-violet-400 border border-violet-500/30'
                : 'text-slate-500 cursor-not-allowed'
            }`}
            title="Duplicate Clip (Shortcut: Ctrl+D)"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-700 mx-1" />

          {/* Add Track Button */}
          <button
            id="btn-add-timeline-track"
            onClick={() => setShowAddTrackModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 transition-all shadow-sm"
            title="Add New Video, Audio or Subtitle Track"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Track</span>
          </button>

          <div className="h-4 w-px bg-slate-700 mx-1" />

          {/* Snapping Toggle */}
          <button
            onClick={() => setIsSnapping(!isSnapping)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg font-semibold border transition-all ${
              isSnapping
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-[#1a202c] text-slate-400 border-slate-700'
            }`}
            title="Magnetic Snapping (Magnet)"
          >
            <Magnet className="w-3.5 h-3.5" />
            <span>Snap</span>
          </button>
        </div>

        {/* Right Zoom Controls */}
        <div className="flex items-center gap-2 text-slate-400">
          <button
            onClick={() => setZoomLevel((z) => Math.max(20, z - 10))}
            className="p-1 rounded hover:bg-slate-800 text-slate-300"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min="20"
            max="120"
            value={zoomLevel}
            onChange={(e) => setZoomLevel(parseInt(e.target.value, 10))}
            className="w-24 accent-cyan-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
          />

          <button
            onClick={() => setZoomLevel((z) => Math.min(120, z + 10))}
            className="p-1 rounded hover:bg-slate-800 text-slate-300"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <span className="text-[10px] font-mono text-slate-400">{zoomLevel} px/s</span>
        </div>
      </div>

      {/* Main Multi-Track Scroll Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Track Headers Panel */}
        <div className="w-60 bg-[#131722] border-r border-[#232936] flex flex-col shrink-0 z-20 overflow-y-auto custom-scrollbar">
          {/* Ruler Corner Header */}
          <div className="h-6 border-b border-[#232936] bg-[#10141e] px-2 flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
            <span>TRACKS ({tracks.length})</span>
            <span className="text-cyan-400">Cross-Track Drag</span>
          </div>

          {/* Track Controls List */}
          <div className="flex-1 divide-y divide-[#232936]">
            {tracks.map((track, idx) => (
              <div
                key={track.id}
                style={{ height: `${TRACK_ROW_HEIGHT}px` }}
                className={`px-2 flex items-center justify-between transition-colors ${
                  hoveredTrackId === track.id
                    ? 'bg-cyan-950/60 border-l-2 border-cyan-400'
                    : 'bg-[#141926] hover:bg-[#192030]'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                  <div
                    style={{ backgroundColor: track.color }}
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                  />
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-200 truncate block" title={track.name}>
                      {track.name}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">
                      {track.type}
                    </span>
                  </div>
                </div>

                {/* Track Actions */}
                <div className="flex items-center gap-0.5 shrink-0">
                  {/* Reorder Up/Down */}
                  {onMoveTrack && (
                    <div className="flex flex-col">
                      <button
                        onClick={() => onMoveTrack(track.id, 'up')}
                        disabled={idx === 0}
                        className="p-0.5 text-slate-500 hover:text-slate-200 disabled:opacity-20"
                        title="Move Track Up"
                      >
                        <ArrowUp className="w-2.5 h-2.5" />
                      </button>
                      <button
                        onClick={() => onMoveTrack(track.id, 'down')}
                        disabled={idx === tracks.length - 1}
                        className="p-0.5 text-slate-500 hover:text-slate-200 disabled:opacity-20"
                        title="Move Track Down"
                      >
                        <ArrowDown className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  )}

                  {/* Mute */}
                  <button
                    onClick={() => onToggleTrackMute(track.id)}
                    className={`p-1 rounded hover:bg-slate-800 ${
                      track.muted ? 'text-rose-400' : 'text-slate-400'
                    }`}
                    title="Mute Track"
                  >
                    {track.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  </button>

                  {/* Lock */}
                  <button
                    onClick={() => onToggleTrackLock(track.id)}
                    className={`p-1 rounded hover:bg-slate-800 ${
                      track.locked ? 'text-amber-400' : 'text-slate-400'
                    }`}
                    title="Lock Track"
                  >
                    {track.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>

                  {/* Delete Track (if more than 1 track) */}
                  {onDeleteTrack && tracks.length > 1 && (
                    <button
                      onClick={() => onDeleteTrack(track.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-950/40"
                      title="Delete Track"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Tracks & Playhead Timeline Area */}
        <div
          ref={timelineRef}
          onMouseDown={handleTimelineMouseDown}
          className="flex-1 overflow-x-auto overflow-y-auto relative bg-[#0b0e14] custom-scrollbar cursor-crosshair"
        >
          <div style={{ width: `${timelinePixelWidth}px` }} className="relative min-h-full">
            {/* 1. Time Ruler */}
            <div className="h-6 bg-[#121620] border-b border-[#232936] relative sticky top-0 z-20 select-none">
              {rulerTicks}
            </div>

            {/* 2. Track Rows Container */}
            <div ref={tracksContainerRef} className="divide-y divide-[#1e2535]">
              {tracks.map((track) => {
                const trackClips = clips.filter((c) => c.trackId === track.id);
                const isHoveredTarget = hoveredTrackId === track.id;

                return (
                  <div
                    key={track.id}
                    style={{ height: `${TRACK_ROW_HEIGHT}px` }}
                    className={`relative transition-colors ${
                      isHoveredTarget
                        ? 'bg-cyan-950/30 ring-1 ring-inset ring-cyan-500/50'
                        : 'bg-[#0e121a]/80'
                    }`}
                  >
                    {/* Track grid lines */}
                    <div className="absolute inset-0 border-b border-slate-800/40 pointer-events-none" />

                    {/* Render Track Clips */}
                    {trackClips.map((clip) => {
                      const leftPx = clip.startTime * zoomLevel;
                      const widthPx = Math.max(24, clip.duration * zoomLevel);
                      const isSelected = activeClipId === clip.id;
                      const isBeingDragged = draggingClipId === clip.id;

                      return (
                        <div
                          key={clip.id}
                          style={{
                            left: `${leftPx}px`,
                            width: `${widthPx}px`
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectClip(clip.id);
                          }}
                          onMouseDown={(e) => handleClipDragStart(e, clip, null)}
                          className={`absolute top-1 bottom-1 rounded-lg overflow-hidden cursor-grab active:cursor-grabbing select-none transition-all flex items-center px-2 z-10 border ${
                            isSelected
                              ? 'border-cyan-400 ring-2 ring-cyan-400/50 shadow-lg shadow-cyan-500/20'
                              : 'border-slate-700/80 hover:border-slate-500'
                          } ${
                            isBeingDragged ? 'opacity-90 scale-[1.02] shadow-2xl z-30' : ''
                          } ${
                            clip.type === 'video'
                              ? 'bg-gradient-to-r from-cyan-950 to-blue-900 text-cyan-200'
                              : clip.type === 'audio'
                              ? 'bg-gradient-to-r from-emerald-950 to-teal-900 text-emerald-200'
                              : 'bg-gradient-to-r from-amber-950 to-orange-900 text-amber-200'
                          }`}
                        >
                          {/* Left Trim Handle */}
                          <div
                            onMouseDown={(e) => handleClipDragStart(e, clip, 'left')}
                            className="absolute left-0 top-0 bottom-0 w-2 hover:w-3 bg-cyan-400/60 hover:bg-cyan-400 cursor-ew-resize opacity-0 hover:opacity-100 transition-all rounded-l"
                            title="Trim Clip In-Point"
                          />

                          {/* Clip Name & Speed Badge */}
                          <div className="flex-1 flex items-center justify-between min-w-0 pr-1 pointer-events-none">
                            <span className="text-xs font-semibold truncate tracking-tight">
                              {clip.name}
                            </span>

                            <div className="flex items-center gap-1 shrink-0 ml-1">
                              {clip.speed !== 1 && (
                                <span className="text-[9px] bg-black/60 px-1 rounded font-mono text-cyan-400">
                                  {clip.speed}x
                                </span>
                              )}
                              {clip.shaderEffect && clip.shaderEffect !== 'none' && (
                                <span className="text-[9px] bg-violet-950/80 text-violet-300 px-1 rounded font-mono border border-violet-500/30">
                                  FX
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Right Trim Handle */}
                          <div
                            onMouseDown={(e) => handleClipDragStart(e, clip, 'right')}
                            className="absolute right-0 top-0 bottom-0 w-2 hover:w-3 bg-cyan-400/60 hover:bg-cyan-400 cursor-ew-resize opacity-0 hover:opacity-100 transition-all rounded-r"
                            title="Trim Clip Out-Point"
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* 3. Interactive Red/Cyan Playhead */}
            <div
              style={{ left: `${currentTime * zoomLevel}px` }}
              className="absolute top-0 bottom-0 w-0.5 bg-rose-500 pointer-events-none z-30 shadow-lg shadow-rose-500/50"
            >
              {/* Playhead Diamond Head */}
              <div className="absolute -top-1 -translate-x-1/2 w-3.5 h-3.5 bg-rose-500 rotate-45 rounded-xs shadow-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Add Track Dialog / Modal */}
      {showAddTrackModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121622] border border-[#273248] rounded-2xl p-5 w-full max-w-sm shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-[#232936]">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Add New Timeline Track</span>
              </h3>
              <button
                onClick={() => setShowAddTrackModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Track Type Selection */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Track Type:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewTrackType('video');
                    setNewTrackColor('#06b6d4');
                  }}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    newTrackType === 'video'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-md'
                      : 'bg-[#161c28] text-slate-400 border-[#232936] hover:text-slate-200'
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span className="text-xs font-bold">Video / PIP</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNewTrackType('audio');
                    setNewTrackColor('#10b981');
                  }}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    newTrackType === 'audio'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-md'
                      : 'bg-[#161c28] text-slate-400 border-[#232936] hover:text-slate-200'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  <span className="text-xs font-bold">Audio / BGM</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNewTrackType('text');
                    setNewTrackColor('#f59e0b');
                  }}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    newTrackType === 'text'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-md'
                      : 'bg-[#161c28] text-slate-400 border-[#232936] hover:text-slate-200'
                  }`}
                >
                  <Type className="w-4 h-4" />
                  <span className="text-xs font-bold">Text / Sub</span>
                </button>
              </div>
            </div>

            {/* Track Name */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Track Name (Optional)
              </label>
              <input
                type="text"
                placeholder={
                  newTrackType === 'video'
                    ? 'e.g. Video 3 (PIP Overlay)'
                    : newTrackType === 'audio'
                    ? 'e.g. Sound FX Track'
                    : 'e.g. Lower Third Titles'
                }
                value={newTrackName}
                onChange={(e) => setNewTrackName(e.target.value)}
                className="w-full bg-[#0d1017] border border-[#2b364c] rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
              />
            </div>

            {/* Track Color Pill */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Track Color Accent
              </label>
              <div className="flex items-center gap-2">
                {['#06b6d4', '#3b82f6', '#8b5cf6', '#10b981', '#14b8a6', '#f59e0b', '#f43f5e'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewTrackColor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full transition-transform ${
                      newTrackColor === c ? 'scale-125 ring-2 ring-white shadow-lg' : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddTrackModal(false)}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateTrack}
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-bold shadow-lg shadow-cyan-500/20"
              >
                Create Track
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
