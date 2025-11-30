"use client";

import { useEditorStore } from "@/state/useEditorStore";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import type { LayerStyles } from "@/core/document/types";

function StyleSection({ title, enabled, onToggle, children }: { title: string, enabled: boolean, onToggle: () => void, children: React.ReactNode }) {
  return (
    <div className="border-b border-neutral-800 pb-3">
      <div className="flex items-center justify-between mb-2">
        <Label className="text-sm font-medium">{title}</Label>
        <Checkbox checked={enabled} onCheckedChange={onToggle} />
      </div>
      {enabled && <div className="space-y-3 pl-2">{children}</div>}
    </div>
  );
}

function SliderSetting({ label, value, min, max, step = 1, onChange }: { label: string, value: number, min: number, max: number, step?: number, onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1 text-xs text-neutral-400">{label}: {value.toFixed(2)}</div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
        className="w-full"
      />
    </div>
  );
}

function ColorSetting({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) {
  return (
    <div>
      <div className="mb-1 text-xs text-neutral-400">{label}</div>
      <Input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-8 p-1 bg-neutral-900 border-neutral-700"
      />
    </div>
  );
}

export default function LayerStylePanel() {
  const doc = useEditorStore((s) => s.document);
  const id = useEditorStore((s) => s.activeLayerId);
  const setDoc = useEditorStore((s) => s.setDocument);

  if (!doc || !id) return null;

  const layer = doc.layers[id];
  const styles = layer.styles ?? {};

  function update(section: keyof LayerStyles, key: string, value: any) {
    const newStyles = {
      ...styles,
      [section]: { ...(styles[section] || { enabled: false }), [key]: value, enabled: true },
    };
    const newLayers = { ...doc!.layers, [id!]: { ...layer, styles: newStyles } };
    setDoc({ ...doc, layers: newLayers });
  }

  function toggle(section: keyof LayerStyles) {
    const sectionStyles = styles[section] || { enabled: false };
    const newStyles = {
      ...styles,
      [section]: { ...sectionStyles, enabled: !sectionStyles.enabled },
    };
    const newLayers = { ...doc!.layers, [id!]: { ...layer, styles: newStyles } };
    setDoc({ ...doc, layers: newLayers });
  }

  return (
    <div className="p-3 space-y-4 text-neutral-200 text-xs">
      <div className="font-semibold text-sm">Layer Styles</div>

      {/* Drop Shadow */}
      <StyleSection
        title="Drop Shadow"
        enabled={styles.dropShadow?.enabled ?? false}
        onToggle={() => toggle("dropShadow")}
      >
        <ColorSetting
          label="Color"
          value={styles.dropShadow?.color ?? "#000000"}
          onChange={(v) => update("dropShadow", "color", v)}
        />
        <SliderSetting
          label="Opacity"
          value={styles.dropShadow?.opacity ?? 0.5}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => update("dropShadow", "opacity", v)}
        />
        <SliderSetting
          label="Angle"
          value={styles.dropShadow?.angle ?? 90}
          min={0}
          max={360}
          onChange={(v) => update("dropShadow", "angle", v)}
        />
        <SliderSetting
          label="Distance"
          value={styles.dropShadow?.distance ?? 10}
          min={0}
          max={100}
          onChange={(v) => update("dropShadow", "distance", v)}
        />
        <SliderSetting
          label="Blur"
          value={styles.dropShadow?.blur ?? 20}
          min={0}
          max={100}
          onChange={(v) => update("dropShadow", "blur", v)}
        />
      </StyleSection>

      {/* Stroke */}
      <StyleSection
        title="Stroke"
        enabled={styles.stroke?.enabled ?? false}
        onToggle={() => toggle("stroke")}
      >
        <ColorSetting
          label="Color"
          value={styles.stroke?.color ?? "#ffffff"}
          onChange={(v) => update("stroke", "color", v)}
        />
        <SliderSetting
          label="Size"
          value={styles.stroke?.size ?? 3}
          min={1}
          max={40}
          onChange={(v) => update("stroke", "size", v)}
        />
      </StyleSection>

      {/* Outer Glow */}
      <StyleSection
        title="Outer Glow"
        enabled={styles.outerGlow?.enabled ?? false}
        onToggle={() => toggle("outerGlow")}
      >
        <ColorSetting
          label="Color"
          value={styles.outerGlow?.color ?? "#ffff00"}
          onChange={(v) => update("outerGlow", "color", v)}
        />
        <SliderSetting
          label="Opacity"
          value={styles.outerGlow?.opacity ?? 0.5}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => update("outerGlow", "opacity", v)}
        />
        <SliderSetting
          label="Size"
          value={styles.outerGlow?.size ?? 25}
          min={0}
          max={100}
          onChange={(v) => update("outerGlow", "size", v)}
        />
      </StyleSection>

      {/* Gradient Overlay */}
      <StyleSection
        title="Gradient Overlay"
        enabled={styles.gradientOverlay?.enabled ?? false}
        onToggle={() => toggle("gradientOverlay")}
      >
        <SliderSetting
          label="Angle"
          value={styles.gradientOverlay?.angle ?? 0}
          min={0}
          max={360}
          onChange={(v) => update("gradientOverlay", "angle", v)}
        />
      </StyleSection>
    </div>
  );
}
