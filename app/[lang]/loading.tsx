export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[60vh] items-center justify-center"
    >
      <span className="relative flex h-16 w-16 items-center justify-center">
        {/* pista estática */}
        <span className="absolute inset-0 rounded-full border-4 border-green-900/40" />
        {/* aro giratorio */}
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-green-500 border-r-green-500/60 motion-reduce:animate-none" />
        {/* núcleo */}
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-green-400 motion-reduce:animate-none" />
      </span>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
