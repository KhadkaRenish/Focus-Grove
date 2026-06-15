import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-4 h-12 w-80 max-w-full" />
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="h-36 rounded-3xl" />)}
      </div>
    </div>
  );
}
