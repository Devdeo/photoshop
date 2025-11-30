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
import { Button } from "../ui/button";

const FONT_FAMILIES = [
  { label: "Inter", value: "Inter, system-ui, sans-serif" },
  { label: "System UI", value: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif" },
  { label: "Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Mono", value: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace" },
];

export function TextPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const updateLayer = useEditorStore((s) => s.updateLayer);

  if (!document || !activeLayerId) {
    return (
      <div className="p-3 text-xs text-muted-foreground">
        Select a text layer to edit its properties.
      </div>
    );
  }

  const layer = document.layers[activeLayerId];
  if (!layer || layer.type !== "text") {
    return (
      <div className="p-3 text-xs text-muted-foreground">
        Select a text layer to see its properties.
      </div>
    );
  }

  const t = layer as TextLayer;

  function update(values: Partial<TextLayer>) {
    updateLayer(layer!.id, (l) => ({ ...l, ...values }));
  }

  return (
    <div className="p-3 space-y-4 text-xs">
      <div className="font-semibold text-sm text-neutral-300">Text</div>

      {/* Content */}
      <div className="space-y-2">
        <Label htmlFor="text-content" className="text-xs text-neutral-400">Content</Label>
        <Textarea
          id="text-content"
          value={t.text}
          onChange={(e) => update({ text: e.target.value })}
          rows={4}
          className="w-full text-xs"
        />
      </div>

      {/* Font family */}
      <div className="space-y-2">
        <Label htmlFor="font-family-select" className="text-xs text-neutral-400">Font</Label>
        <Select
          value={t.fontFamily}
          onValueChange={(v) => update({ fontFamily: v })}
        >
          <SelectTrigger id="font-family-select">
            <SelectValue placeholder="Select a font" />
          </SelectTrigger>
          <SelectContent>
            {FONT_FAMILIES.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Size & color */}
      <div className="flex gap-2">
        <div className="flex-1 space-y-2">
          <Label htmlFor="font-size-input" className="text-xs text-neutral-400">Size</Label>
          <Input
            id="font-size-input"
            type="number"
            min={6}
            max={200}
            value={t.fontSize}
            onChange={(e) => update({ fontSize: Number(e.target.value) || 12 })}
            className="w-full"
          />
        </div>
        <div className="w-16 space-y-2">
          <Label htmlFor="color-input" className="text-xs text-neutral-400">Color</Label>
          <Input
            id="color-input"
            type="color"
            value={t.color}
            onChange={(e) => update({ color: e.target.value })}
            className="w-full h-10 p-1"
          />
        </div>
      </div>

      {/* Style row */}
      <div className="flex gap-2">
        <Button
          onClick={() =>
            update({ fontWeight: t.fontWeight === "bold" ? "normal" : "bold" })
          }
          variant={t.fontWeight === "bold" ? "secondary" : "outline"}
          className="flex-1"
        >
          B
        </Button>
        <Button
          onClick={() =>
            update({ fontStyle: t.fontStyle === "italic" ? "normal" : "italic" })
          }
          variant={t.fontStyle === "italic" ? "secondary" : "outline"}
          className="flex-1 italic"
        >
          I
        </Button>
      </div>

      {/* Align */}
      <div className="space-y-2">
        <Label className="text-xs text-neutral-400">Align</Label>
        <div className="flex gap-1">
          {(["left", "center", "right"] as const).map((a) => (
            <Button
              key={a}
              onClick={() => update({ align: a })}
              variant={t.align === a ? "secondary" : "outline"}
              className="flex-1"
            >
              {a[0].toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      {/* Line height & letter spacing */}
      <div className="flex gap-4">
        <div className="flex-1 space-y-2">
          <Label htmlFor="line-height-slider" className="text-xs text-neutral-400">
            Line Height: {t.lineHeight.toFixed(2)}×
          </Label>
          <Slider
            id="line-height-slider"
            min={0.8}
            max={2.5}
            step={0.05}
            value={[t.lineHeight]}
            onValueChange={(v) => update({ lineHeight: v[0] })}
            className="w-full"
          />
        </div>
        <div className="flex-1 space-y-2">
          <Label htmlFor="letter-spacing-slider" className="text-xs text-neutral-400">
            Spacing: {t.letterSpacing.toFixed(1)} px
          </Label>
          <Slider
            id="letter-spacing-slider"
            min={-5}
            max={20}
            step={0.5}
            value={[t.letterSpacing]}
            onValueChange={(v) => update({ letterSpacing: v[0] })}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
