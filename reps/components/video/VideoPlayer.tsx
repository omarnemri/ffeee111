"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { cn, formatDuration } from "@/lib/utils";
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipForward, SkipBack } from "lucide-react";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  onProgress?: (progress: number) => void;
}

export function VideoPlayer({ src, poster, title, onProgress }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const glowRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [buffered, setBuffered] = useState(0);
  const controlsTimer = useRef<NodeJS.Timeout>();

  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimer.current);
    controlsTimer.current = setTimeout(() => { if (playing) setShowControls(false); }, 3000);
  }, [playing]);

  useEffect(() => {
    const video = videoRef.current;
    const glow = glowRef.current;
    if (!video) return;

    const onTime = () => {
      setCurrentTime(video.currentTime);
      onProgress?.(video.currentTime);
      if (video.buffered.length > 0) setBuffered(video.buffered.end(video.buffered.length - 1));
      if (glow && Math.abs(glow.currentTime - video.currentTime) > 0.5) {
        glow.currentTime = video.currentTime;
      }
    };
    const onDur = () => setDuration(video.duration || 0);
    const onPlay = () => { setPlaying(true); glow?.play().catch(() => {}); };
    const onPause = () => { setPlaying(false); glow?.pause(); };
    const onEnded = () => { setPlaying(false); glow?.pause(); };

    video.addEventListener("timeupdate", onTime);
    video.addEventListener("durationchange", onDur);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("durationchange", onDur);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
    };
  }, [onProgress]);

  const togglePlay = () => { const v = videoRef.current; if (!v) return; playing ? v.pause() : v.play(); };
  const toggleMute = () => { const v = videoRef.current; if (!v) return; v.muted = !muted; setMuted(!muted); };
  const handleVolumeChange = (val: number) => { const v = videoRef.current; if (!v) return; v.volume = val; setVolume(val); setMuted(val === 0); };
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const r = e.currentTarget.getBoundingClientRect();
    const t = ((e.clientX - r.left) / r.width) * duration;
    v.currentTime = t;
    if (glowRef.current) glowRef.current.currentTime = t;
  };
  const skip = (s: number) => {
    const v = videoRef.current;
    if (!v) return;
    const t = Math.max(0, Math.min(duration, v.currentTime + s));
    v.currentTime = t;
    if (glowRef.current) glowRef.current.currentTime = t;
  };
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) { containerRef.current?.requestFullscreen(); setFullscreen(true); }
    else { document.exitFullscreen(); setFullscreen(false); }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPct = duration > 0 ? (buffered / duration) * 100 : 0;

  return (
    <div className="relative w-full">
      {/* Dynamic ambient glow — secondary video mirrors live playback colors */}
      <div className="absolute -inset-8 -z-10 overflow-hidden pointer-events-none" aria-hidden>
        <video
          ref={glowRef}
          src={src}
          muted
          playsInline
          preload="none"
          className="w-full h-full object-cover scale-110 blur-3xl opacity-25 mix-blend-screen"
        />
        {poster && (
          <img
            src={poster}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover scale-110 blur-3xl transition-opacity duration-700 ${playing ? "opacity-0" : "opacity-20"}`}
          />
        )}
      </div>

      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-2xl shadow-black/70"
        onMouseMove={showControlsTemporarily}
        onMouseLeave={() => playing && setShowControls(false)}
        onClick={togglePlay}
      >
        <video ref={videoRef} src={src} poster={poster} className="w-full h-full" playsInline preload="metadata" />

        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-14 h-14 bg-black/60 backdrop-blur-sm rounded-md flex items-center justify-center border border-white/10">
              <Play className="w-6 h-6 text-white fill-white ml-0.5" />
            </div>
          </div>
        )}

        <div
          className={cn("absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-4 pt-8 pb-3 transition-opacity duration-300", showControls ? "opacity-100" : "opacity-0")}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative w-full h-1 bg-white/20 rounded-full cursor-pointer mb-3 group/seek" onClick={handleSeek}>
            <div className="absolute inset-y-0 left-0 bg-white/20 rounded-full" style={{ width: `${bufferedPct}%` }} />
            <div className="absolute inset-y-0 left-0 bg-white rounded-full" style={{ width: `${progress}%` }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover/seek:opacity-100 transition-opacity" style={{ left: `calc(${progress}% - 6px)` }} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="text-white hover:text-white/80 transition-colors">
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              </button>
              <button onClick={() => skip(-10)} className="text-white/70 hover:text-white transition-colors"><SkipBack className="w-3.5 h-3.5" /></button>
              <button onClick={() => skip(10)} className="text-white/70 hover:text-white transition-colors"><SkipForward className="w-3.5 h-3.5" /></button>
              <div className="flex items-center gap-2">
                <button onClick={toggleMute} className="text-white/70 hover:text-white transition-colors">
                  {muted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <input type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} onChange={(e) => handleVolumeChange(parseFloat(e.target.value))} className="w-16 h-1" />
              </div>
              <span className="text-white/70 text-[11px] font-mono tracking-wider">
                {formatDuration(Math.floor(currentTime))} / {formatDuration(Math.floor(duration))}
              </span>
            </div>
            <button onClick={toggleFullscreen} className="text-white/70 hover:text-white transition-colors">
              {fullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
