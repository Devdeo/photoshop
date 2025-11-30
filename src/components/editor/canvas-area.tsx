import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card } from "../ui/card";

export function CanvasArea() {
  const canvasImage = PlaceHolderImages.find((img) => img.id === "main-canvas");

  return (
    <Card className="w-full h-full max-w-full max-h-full aspect-[3/2] shadow-2xl shadow-primary/10 overflow-hidden flex items-center justify-center bg-muted">
      {canvasImage && (
        <Image
          src={canvasImage.imageUrl}
          alt={canvasImage.description}
          width={1200}
          height={800}
          className="object-contain"
          data-ai-hint={canvasImage.imageHint}
          priority
        />
      )}
    </Card>
  );
}
