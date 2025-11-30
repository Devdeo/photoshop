// src/components/editor/TextPanel.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { TextLayer } from "@/core/document/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "../ui/slider";

export function TextPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const updateLayer = useEditorStore((s) => s.updateLayer);

  if (!document || !activeLayerId) {
    return (
      <div className="text-xs text-muted-foreground">No text layer selected.</div>
    );
  }

  const layer = document.layers[activeLayerId];
  if (!layer || layer.type !== "text") {
    return (
      <div className="text-xs text-muted-foreground">Select a text layer to see its properties.</div>
    );
  }

  function update(partial: Partial<TextLayer>) {
    updateLayer(layer.id, (l) => ({ ...l, ...partial }));
  }

  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm">Text Properties</div>

      <div className="space-y-2">
        <Label htmlFor="text-content" className="text-xs">
          Content
        </Label>
        <Textarea
          id="text-content"
          value={layer.text}
          onChange={(e) => update({ text: e.target.value })}
          className="h-20 text-xs"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="font-size-slider" className="text-xs">
          Font Size: {layer.fontSize}px
        </Label>
        <Slider
          id="font-size-slider"
          min={8}
          max={256}
          step={1}
          value={[layer.fontSize]}
          onValueChange={(v) => update({ fontSize: v[0] })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="color-picker" className="text-xs">
          Color
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="color-picker"
            type="color"
            value={layer.color}
            onChange={(e) => update({ color: e.target.value })}
            className="w-10 h-10 p-1 bg-card border-border"
          />
          <Input
            type="text"
            value={layer.color}
            onChange={(e) => update({ color: e.target.value })}
            className="flex-1"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="text-align" className="text-xs">
          Alignment
        </Label>
        <Select
          value={layer.align}
          onValueChange={(v: "left" | "center" | "right") =>
            update({ align: v })
          }
        >
          <SelectTrigger id="text-align">
            <SelectValue placeholder="Alignment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Left</SelectItem>
            <SelectItem value="center">Center</SelectItem>
            <SelectItem value="right">Right</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
