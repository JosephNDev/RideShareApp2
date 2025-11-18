import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonLoader() {
  return (
    <div className="absolute inset-0 z-10 bg-background">
      <div className="h-full w-full animate-shimmer bg-gradient-to-r from-background via-muted/30 to-background bg-[length:2000px_100%]" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  );
}
