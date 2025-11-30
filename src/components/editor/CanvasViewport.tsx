export function CanvasViewport() {
  return (
    <div className="flex-1 bg-background flex justify-center items-center m-4">
      <div className="w-full h-full bg-card shadow-md flex justify-center items-center">
        <p className="text-lg text-muted-foreground">Canvas Area</p>
      </div>
    </div>
  );
}
