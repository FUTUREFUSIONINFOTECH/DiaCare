import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { CourseLesson } from '../../types/diacare';
import { COURSE_THUMB_IMAGE } from '../../data/seedData';
import { formatSecondsToMMSS } from '../../utils/formatters';

interface InteractiveVideoPlayerProps {
  lesson: CourseLesson;
  initialSeconds: number;
  onSaveProgress: (seconds: number) => void;
  onComplete: () => void;
}

export function InteractiveVideoPlayer({
  lesson,
  initialSeconds,
  onSaveProgress,
  onComplete,
}: InteractiveVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(initialSeconds);

  useEffect(() => {
    setCurrentSec(initialSeconds);
    setIsPlaying(false);
  }, [lesson.id, initialSeconds]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = Math.min(lesson.durationSeconds, prev + 1);
        onSaveProgress(next);
        if (next >= lesson.durationSeconds) {
          setIsPlaying(false);
          onComplete();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, lesson.durationSeconds, onSaveProgress, onComplete]);

  const progressPct =
    lesson.durationSeconds > 0
      ? Math.min(100, Math.round((currentSec / lesson.durationSeconds) * 100))
      : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-white">
      {/* Video Frame */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
        <img
          src={COURSE_THUMB_IMAGE}
          alt={lesson.title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            isPlaying ? 'opacity-70' : 'opacity-45'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

        <div className="absolute left-3 top-3 rounded bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] text-teal-300">
          {lesson.videoFileName || 'recorded_lesson.mp4'}
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-teal-600 text-white shadow-lg hover:bg-teal-500 transition-colors"
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>

        <div className="absolute bottom-2.5 left-3 right-3">
          <div className="text-xs font-semibold text-white truncate">{lesson.title}</div>
          <div className="mt-0.5 text-[11px] text-slate-300 line-clamp-1">{lesson.summary}</div>
        </div>
      </div>

      {/* Player Controls & Resume Progress Bar */}
      <div className="space-y-2 p-3 bg-slate-950">
        <input
          type="range"
          min={0}
          max={lesson.durationSeconds}
          value={currentSec}
          onChange={(e) => {
            const val = Number(e.target.value);
            setCurrentSec(val);
            onSaveProgress(val);
          }}
          className="w-full accent-teal-500 cursor-pointer"
        />
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 font-medium text-white hover:bg-slate-700"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isPlaying ? 'Pause' : currentSec > 0 ? 'Resume' : 'Start Watch'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentSec(0);
                onSaveProgress(0);
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-1 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Restart
            </button>
          </div>
          <div className="flex items-center gap-2 font-mono tabular-nums">
            <Volume2 className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {formatSecondsToMMSS(currentSec)} / {formatSecondsToMMSS(lesson.durationSeconds)} ({progressPct}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
