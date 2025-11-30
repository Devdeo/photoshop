import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { ScrollArea } from "../ui/scroll-area";

const filters = [
  { name: "Grayscale", imageId: "filter-thumb-1" },
  { name: "Sepia", imageId: "filter-thumb-2" },
  { name: "Invert", imageId: "filter-thumb-3" },
  { name: "Vintage", imageId: "filter-thumb-4" },
  { name: "Lomo", imageId: "filter-thumb-5" },
  { name: "Clarity", imageId: "filter-thumb-6" },
  { name: "Sunrise", imageId: "filter-thumb-1" },
  { name: "Cross Process", imageId: "filter-thumb-2" },
  { name: "Nostalgia", imageId: "filter-thumb-3" },
];

export function FiltersPanel() {
  return (
    <div className="h-full">
      <h3 className="text-lg font-semibold mb-4">Filters & Effects</h3>
      <div className="grid grid-cols-3 gap-4">
        {filters.map((filter, index) => {
          const image = PlaceHolderImages.find((img) => img.id === filter.imageId);
          return (
            <div key={index} className="group cursor-pointer">
              <div className="overflow-hidden rounded-lg aspect-square border-2 border-transparent group-hover:border-primary transition-colors">
                {image && (
                  <Image
                    src={image.imageUrl}
                    alt={filter.name}
                    width={100}
                    height={100}
                    className="object-cover w-full h-full"
                    data-ai-hint={image.imageHint}
                  />
                )}
              </div>
              <p className="text-center text-sm mt-2 text-muted-foreground group-hover:text-foreground transition-colors">
                {filter.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
