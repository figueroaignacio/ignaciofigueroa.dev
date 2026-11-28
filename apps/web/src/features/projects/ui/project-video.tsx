import { cn } from '@/shared/lib/cn';

interface ProjectVideoProps {
  videoUrl?: string | null;
  poster?: string;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
}

export function ProjectVideo({
  videoUrl,
  poster,
  className,
  autoPlay,
  muted,
  loop,
  controls = true,
}: ProjectVideoProps) {
  if (!videoUrl) return null;

  return (
    <div className={cn('my-6 md:my-8 overflow-hidden rounded-xl bg-muted/20 shadow-sm', className)}>
      <video
        src={videoUrl}
        poster={poster}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        className="w-full aspect-video object-cover"
        preload="metadata"
        playsInline
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
