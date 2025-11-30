
// src/components/editor/ExportDialog.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import { useState } from "react";
import { rasterizeDocument } from "@/core/export/rasterize";
import { downloadBlob } from "@/utils/download";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Slider } from "../ui/slider";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ExportDialog({ open, onClose }: ExportDialogProps) {
  const doc = useEditorStore((s) => s.document);

  const [format, setFormat] = useState("png");
  const [scale, setScale] = useState(1);
  const [quality, setQuality] = useState(0.92);
  const [bgColor, setBgColor] = useState("#00000000"); // transparent

  if (!open || !doc) return null;

  async function onExport() {
    const canvas = await rasterizeDocument(doc!, scale);

    const ctx = canvas.getContext("2d");

    // optional background fill when not using transparent PNG
    if (ctx && (format !== "png" || bgColor.slice(-2) !== "00")) {
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    canvas.toBlob(
      (blob) => {
        if (blob) {
          downloadBlob(blob, `export.${format === "jpeg" ? "jpg" : format}`);
        }
      },
      `image/${format}`,
      quality
    );

    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex justify-center items-center">
      <div className="bg-white border border-[#dcdcdc] rounded-xl p-6 w-full max-w-md shadow-2xl text-[#111] space-y-6">
        <h2 className="text-lg font-semibold">Export Image</h2>

        {/* Format */}
        <div className="space-y-2">
          <Label className="text-xs">Format</Label>
          <Select value={format} onValueChange={setFormat}>
            <SelectTrigger>
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="png">PNG (transparent)</SelectItem>
              <SelectItem value="jpeg">JPG</SelectItem>
              <SelectItem value="webp">WEBP</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Scale */}
        <div className="space-y-2">
          <Label className="text-xs">Resolution</Label>
          <Select value={String(scale)} onValueChange={(v) => setScale(Number(v))}>
            <SelectTrigger>
              <SelectValue placeholder="Select scale" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.5">50%</SelectItem>
              <SelectItem value="1">100%</SelectItem>
              <SelectItem value="2">200%</SelectItem>
              <SelectItem value="3">300%</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Quality */}
        {(format === "jpeg" || format === "webp") && (
          <div className="space-y-2">
            <Label className="text-xs">Quality ({quality.toFixed(2)})</Label>
            <Slider
              min={0.1}
              max={1}
              step={0.01}
              value={[quality]}
              onValueChange={(v) => setQuality(v[0])}
            />
          </div>
        )}

        {/* Background */}
        <div className="space-y-2">
          <Label className="text-xs">Background Color</Label>
          <Input
            type="color"
            value={bgColor.slice(0, 7)}
            onChange={(e) => setBgColor(e.target.value + "ff")}
            className="w-full h-10 p-1"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          <Button onClick={onExport} variant="primary">Export</Button>
        </div>
      </div>
    </div>
  );
}
