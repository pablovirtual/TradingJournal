import { DashboardSkeleton, ChartSkeleton, TableSkeleton, StatsCardSkeleton } from "@/components/ui/skeletons";

type LoadingPageType = 'dashboard' | 'stats' | 'table' | 'form' | 'default';

interface LoadingPageProps {
  type?: LoadingPageType;
  message?: string;
}

export function LoadingPage({ type = 'default', message = 'Cargando datos...' }: LoadingPageProps) {
  return (
    <div className="container mx-auto px-4 py-6 animate-in fade-in duration-500">
      <div className="text-center mb-8">
        <div className="inline-block p-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
        <p className="text-muted-foreground mt-2">{message}</p>
      </div>
      
      {type === 'dashboard' && <DashboardSkeleton />}
      
      {type === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </div>
      )}
      
      {type === 'table' && (
        <div className="rounded-md border">
          <TableSkeleton rows={8} />
        </div>
      )}
      
      {type === 'form' && (
        <div className="max-w-2xl mx-auto">
          <div className="space-y-2 mb-6">
            <div className="h-8 w-1/3 rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-1/2 rounded-md bg-muted animate-pulse" />
          </div>
          <div className="space-y-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-1/4 rounded-md bg-muted animate-pulse" />
                <div className="h-10 w-full rounded-md bg-muted animate-pulse" />
              </div>
            ))}
            <div className="h-10 w-1/4 rounded-md bg-muted animate-pulse mt-8" />
          </div>
        </div>
      )}
      
      {type === 'default' && (
        <div className="max-w-2xl mx-auto">
          <div className="space-y-4">
            <div className="h-6 w-3/4 rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-full rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-5/6 rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-full rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-3/4 rounded-md bg-muted animate-pulse" />
          </div>
        </div>
      )}
    </div>
  );
}