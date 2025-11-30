import {
  Crop,
  Maximize,
  MousePointer2,
  RotateCw,
  Type,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Separator } from "../ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../ui/tooltip";

export type Tool = "select" | "crop" | "resize" | "rotate" | "text";

const tools: { id: Tool; name: string; icon: React.ReactNode }[] = [
  { id: "select", name: "Select", icon: <MousePointer2 /> },
  { id: "crop", name: "Crop", icon: <Crop /> },
  { id: "resize", name: "Resize", icon: <Maximize /> },
  { id: "rotate", name: "Rotate", icon: <RotateCw /> },
  { id: "text", name: "Text", icon: <Type /> },
];

interface EditorToolbarProps {
  activeTool: Tool;
  onToolSelect: (tool: Tool) => void;
}

export function EditorToolbar({ activeTool, onToolSelect }: EditorToolbarProps) {
  return (
    <Card className="flex flex-col items-center gap-2 p-2 border-r rounded-none bg-card">
      <div className="flex flex-col gap-2">
        {tools.map((tool) => (
          <Tooltip key={tool.id}>
            <TooltipTrigger asChild>
              <Button
                variant={activeTool === tool.id ? "primary" : "ghost"}
                size="icon"
                className={`w-14 h-14 rounded-lg text-lg ${
                  activeTool === tool.id
                    ? "bg-primary text-primary-foreground"
                    : ""
                }`}
                onClick={() => onToolSelect(tool.id)}
              >
                {tool.icon}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>{tool.name}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </Card>
  );
}
