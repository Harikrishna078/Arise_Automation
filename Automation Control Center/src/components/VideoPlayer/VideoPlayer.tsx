import ReactPlayer from 'react-player';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface VideoPlayerProps {
  url?: string;
  className?: string;
}

export function VideoPlayer({ url, className }: VideoPlayerProps) {
  if (!url) {
    return (
      <div className={`rounded-lg border border-border bg-muted/30 p-8 text-center text-muted-foreground ${className ?? ''}`}>
        <p className="font-medium">No video recorded</p>
        <p className="mt-1 text-xs">Re-run tests to capture Playwright video per scenario.</p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="overflow-hidden rounded-lg border border-border bg-black">
        <ReactPlayer src={url} controls width="100%" height="360px" />
      </div>
      <div className="mt-3 flex gap-2">
        <a
          href={url}
          download
          className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted"
        >
          <ArrowDownTrayIcon className="h-4 w-4" />
          Download
        </a>
      </div>
    </div>
  );
}

