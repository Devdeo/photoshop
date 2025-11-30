import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "../ui/button";
import { Eye, Lock, Trash2, GripVertical, EyeOff } from "lucide-react";

type Layer = {
  id: number;
  name: string;
  visible: boolean;
  locked: boolean;
  imageId: string;
};

const layers: Layer[] = [
  { id: 1, name: "Background", visible: true, locked: true, imageId: "layer-1-thumb" },
  { id: 2, name: "Logo Element", visible: true, locked: false, imageId: "layer-2-thumb" },
  { id: 3, name: "Title Text", visible: false, locked: false, imageId: "layer-3-thumb" },
];

export function LayersPanel() {
  return (
    <div className="h-full">
      <h3 className="text-lg font-semibold mb-4">Layers</h3>
      <div className="space-y-2">
        {layers.map((layer) => {
          const image = PlaceHolderImages.find((img) => img.id === layer.imageId);
          return (
            <div
              key={layer.id}
              className="flex items-center gap-2 p-2 rounded-md bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
              <div className="w-12 h-9 bg-muted rounded overflow-hidden">
                {image && (
                  <Image
                    src={image.imageUrl}
                    alt={layer.name}
                    width={80}
                    height={60}
                    className="object-cover w-full h-full"
                    data-ai-hint={image.imageHint}
                  />
                )}
              </div>
              <span className="flex-1 font-medium text-sm truncate">{layer.name}</span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  {layer.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  {layer.locked ? <Lock className="h-4 w-4" /> : <Trash2 className="h-4 w-4 text-destructive" />}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
