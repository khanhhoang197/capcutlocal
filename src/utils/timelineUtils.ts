import { TimelineClip, TimelineTrack } from '../types/editor';

/**
 * Ensures that within every track, all clips are independent and do not overlap.
 * Clips are arranged by their natural startTime.
 * If two clips overlap within the same track, the subsequent clip starts immediately after the previous clip.
 * Unrelated clips on the same track or other tracks remain completely independent and stationary.
 */
export function resolveNonOverlappingClips(
  clips: TimelineClip[],
  movedClipId?: string
): TimelineClip[] {
  // Group clips by trackId
  const trackGroups: { [trackId: string]: TimelineClip[] } = {};
  for (const clip of clips) {
    if (!trackGroups[clip.trackId]) {
      trackGroups[clip.trackId] = [];
    }
    trackGroups[clip.trackId].push({ ...clip });
  }

  const result: TimelineClip[] = [];

  for (const trackId of Object.keys(trackGroups)) {
    const trackClips = trackGroups[trackId];

    if (trackClips.length <= 1) {
      if (trackClips[0]) {
        trackClips[0].startTime = Math.max(0, parseFloat(trackClips[0].startTime.toFixed(3)));
        result.push(trackClips[0]);
      }
      continue;
    }

    // Sort strictly by startTime ascending.
    // If startTimes are identical, prioritize the non-moved clip first.
    trackClips.sort((a, b) => {
      if (Math.abs(a.startTime - b.startTime) < 0.001) {
        if (a.id === movedClipId) return 1;
        if (b.id === movedClipId) return -1;
        return 0;
      }
      return a.startTime - b.startTime;
    });

    let currentEnd = 0;
    for (let i = 0; i < trackClips.length; i++) {
      const clip = trackClips[i];
      if (clip.startTime < 0) {
        clip.startTime = 0;
      }
      if (clip.startTime < currentEnd) {
        clip.startTime = parseFloat(currentEnd.toFixed(3));
      }
      currentEnd = clip.startTime + clip.duration;
      result.push(clip);
    }
  }

  return result;
}

/**
 * Calculate Z-Index for a clip based on its track position in the timeline.
 * Top tracks in the list (index 0, 1, 2...) have higher visual priority (overlay on top).
 */
export function getClipZIndex(clip: TimelineClip, tracks: TimelineTrack[]): number {
  const trackIndex = tracks.findIndex((t) => t.id === clip.trackId);
  if (trackIndex === -1) return 10;
  // Index 0 gets highest priority (e.g. tracks.length = 5 => zIndex = 50)
  return (tracks.length - trackIndex) * 10;
}
