import { useState } from 'react';
import { ArrowDownTrayIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface ScreenshotViewerProps {
  images?: string[];
}

export function ScreenshotViewer({ images = [] }: ScreenshotViewerProps) {
  const [index, setIndex] = useState(0);

  if (!images.length) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-8 text-center text-muted-foreground">
        <p className="font-medium">No screenshot available</p>
        <p className="mt-1 text-xs">Screenshots are captured automatically on failed scenarios.</p>
      </div>
    );
  }

  const current = images[index] ?? images[0];

  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-border bg-muted">
        <img src={current} alt={`Screenshot ${index + 1}`} className="w-full object-contain" />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => i - 1)}
            className="rounded-md border border-border p-2 disabled:opacity-40"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={index >= images.length - 1}
            onClick={() => setIndex((i) => i + 1)}
            className="rounded-md border border-border p-2 disabled:opacity-40"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
          <span className="self-center text-sm text-muted-foreground">
            {index + 1} / {images.length}
          </span>
        </div>
        <a
          href={current}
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

