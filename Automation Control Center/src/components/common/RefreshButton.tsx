import { useQueryClient } from '@tanstack/react-query';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { checkDataSource } from '@/api';

export function RefreshButton() {
  const queryClient = useQueryClient();

  const refresh = async () => {
    await checkDataSource();
    await queryClient.invalidateQueries();
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={refresh} aria-label="Refresh data">
      <ArrowPathIcon className="h-4 w-4" />
      <span className="hidden sm:inline">Refresh</span>
    </Button>
  );
}
