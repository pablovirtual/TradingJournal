import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

// Esqueleto para tarjetas de estadísticas
export function StatsCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
      <div className="flex items-center space-x-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-[100px]" />
          <Skeleton className="h-6 w-[120px]" />
        </div>
      </div>
    </div>
  );
}

// Esqueleto para tablas de datos
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center p-4 border-b">
        <Skeleton className="h-5 w-full" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center p-4 border-b">
          <Skeleton className="h-4 w-[30%] mr-3" />
          <Skeleton className="h-4 w-[20%] mr-3" />
          <Skeleton className="h-4 w-[15%] mr-3" />
          <Skeleton className="h-4 w-[20%] mr-3" />
          <Skeleton className="h-4 w-[15%]" />
        </div>
      ))}
    </div>
  );
}

// Esqueleto para gráficos
export function ChartSkeleton({ height = "300px" }: { height?: string }) {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-[250px] mb-2" />
        <Skeleton className="h-4 w-[180px]" />
      </CardHeader>
      <CardContent>
        <Skeleton className={`w-full ${height}`} />
      </CardContent>
    </Card>
  );
}

// Esqueleto para formularios
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-[120px]" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <Skeleton className="h-10 w-[120px] mt-6" />
    </div>
  );
}

// Esqueleto para paneles de dashboards
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Fila de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatsCardSkeleton key={i} />
        ))}
      </div>
      
      {/* Fila de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton height="280px" />
        <ChartSkeleton height="280px" />
      </div>
      
      {/* Tabla */}
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-[200px] mb-2" />
          <Skeleton className="h-4 w-[150px]" />
        </CardHeader>
        <CardContent>
          <TableSkeleton rows={3} />
        </CardContent>
      </Card>
    </div>
  );
}