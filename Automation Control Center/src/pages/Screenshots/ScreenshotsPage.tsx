import { ScreenshotViewer } from '@/components/ScreenshotViewer/ScreenshotViewer';
import { useArtifacts } from '@/hooks/useApi';

export function ScreenshotsPage() {
  const { data: shots = [], isLoading } = useArtifacts('screenshot');
  const urls = shots.map((s) => s.url).filter((u): u is string => !!u);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Screenshots</h2>
      {isLoading && <p className="text-muted-foreground">Loading screenshots...</p>}
      {!isLoading && urls.length === 0 && (
        <p className="text-muted-foreground">No screenshots yet. They are captured automatically on failed scenarios.</p>
      )}
      <ScreenshotViewer images={urls} />
    </div>
  );
}
