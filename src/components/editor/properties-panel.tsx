import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { CaseSensitive, Layers, Sparkles } from "lucide-react";
import type { Tool } from "./editor-toolbar";
import { FiltersPanel } from "./filters-panel";
import { LayersPanel } from "./layers-panel";
import { TextPropertiesPanel } from "./text-properties-panel";
import { ScrollArea } from "../ui/scroll-area";

interface PropertiesPanelProps {
  activeTool: Tool;
}

export function PropertiesPanel({ activeTool }: PropertiesPanelProps) {
  const defaultTab = activeTool === "text" ? "text" : "layers";

  return (
    <Card className="border-l rounded-none h-full">
      <Tabs defaultValue={defaultTab} value={defaultTab} className="flex flex-col h-full">
        <TabsList className="grid w-full grid-cols-3 rounded-none bg-card border-b h-auto p-0">
          <TabsTrigger value="layers" className="py-3 rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            <Layers className="h-4 w-4 mr-2" />
            Layers
          </TabsTrigger>
          <TabsTrigger value="filters" className="py-3 rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            <Sparkles className="h-4 w-4 mr-2" />
            Filters
          </TabsTrigger>
          <TabsTrigger value="text" className="py-3 rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary" disabled={activeTool !== 'text'}>
            <CaseSensitive className="h-4 w-4 mr-2" />
            Text
          </TabsTrigger>
        </TabsList>
        <ScrollArea className="flex-1">
          <CardContent className="p-4">
            <TabsContent value="layers">
              <LayersPanel />
            </TabsContent>
            <TabsContent value="filters">
              <FiltersPanel />
            </TabsContent>
            <TabsContent value="text">
              <TextPropertiesPanel />
            </TabsContent>
          </CardContent>
        </ScrollArea>
      </Tabs>
    </Card>
  );
}
