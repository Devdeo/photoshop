// src/components/editor/TopBar/TopBar.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import { clearSelection, getSelectionMask } from "@/core/selection/selectionState";
import {
  copySelectionFromDocument,
  pasteClipboardAsNewLayer,
  hasClipboard,
} from "@/core/selection/clipboard";
import { useEffect, useState } from "react";
import { createRasterLayerFromFile } from "@/core/file/imageLoader";
import { saveAutosave, clearAutosave } from "@/core/storage/localAutosave";
import { getCropBox, clearCrop } from "@/core/crop/cropState";
import { applyCropToDocument } from "@/core/crop/cropLogic";
import { getDisplacement, clearLiquify } from "@/core/tools/liquify/liquifyState";
import { applyLiquifyToBitmap } from "@/core/tools/liquify/liquifyEngine";
import { getBitmap, setBitmap } from "@/core/rendering/bitmapStore";
import ExportDialog from "../ExportDialog";
import { renderDocument } from "@/core/rendering/renderer";


export function TopBar() {
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const selectionPath = useEditorStore((s) => s.selectionPath);
  const addNewLayer = useEditorStore((s) => s.addNewLayer);
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  
  const [clipboardState, setClipboardState] = useState(hasClipboard());
  const [exportOpen, setExportOpen] = useState(false);
  
  useEffect(() => {
    const interval = setInterval(() => {
        if(clipboardState !== hasClipboard()) {
            setClipboardState(hasClipboard());
        }
    }, 200);
    return () => clearInterval(interval);
  }, [clipboardState]);

  function handleCopy() {
    if (!document || !activeLayerId) return;
    const ok = copySelectionFromDocument(document, activeLayerId);
    if (ok) {
      setClipboardState(true);
    }
  }

  function handlePaste() {
    if (!document || !hasClipboard()) return;
    pushHistory("Paste selection");
    pasteClipboardAsNewLayer(document).then(newDoc => {
      if (!newDoc) return;
      setDocument(newDoc);
    });
  }

  function handleDeselect() {
    clearSelection();
    useEditorStore.setState({ selectionPath: null });
  }

  const selectionExists = !!getSelectionMask() && !!selectionPath;

  return (
    <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-card">
      {/* Left */}
      <div className="flex items-center gap-3 text-sm">
        <span className="font-semibold">Pixflow Editor</span>
        <span className="text-xs text-muted-foreground">
          {document ? document.meta.name : "Loading..."}
        </span>
      </div>

      {/* Center */}
      <div className="flex items-center gap-3 text-xs">
        <button
          onClick={undo}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Undo
        </button>
        <button
          onClick={redo}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Redo
        </button>

        <span className="w-px h-4 bg-border mx-1" />

        {activeTool === "crop" && (
          <>
            <button
              onClick={() => {
                const crop = getCropBox();
                if (!crop || !document) return;

                const newDoc = applyCropToDocument(document, crop);
                setDocument(newDoc);
                clearCrop();
              }}
              className="px-3 py-1 bg-green-600 rounded text-black"
            >
              Apply Crop
            </button>

            <button
              onClick={() => {
                clearCrop();
                setActiveTool("move");
              }}
              className="px-3 py-1 bg-neutral-700 rounded"
            >
              Cancel
            </button>
          </>
        )}
        
        {activeTool === "liquify" && (
          <>
            <button
              onClick={() => {
                const disp = getDisplacement();
                if (!disp || !document || !activeLayerId) return;
        
                const layer = document.layers[activeLayerId];
                if (layer.type !== 'raster') return;
                
                const bmp = getBitmap(layer.bitmapId);
                if (!bmp) return;
        
                const out = applyLiquifyToBitmap(bmp, disp);
                setBitmap(layer.bitmapId, out);
        
                clearLiquify();
                pushHistory("Liquify Apply");
                setDocument({ ...document });
                setActiveTool("move");
              }}
              className="px-3 py-1 bg-green-500 rounded text-black"
            >
              Apply
            </button>
        
            <button
              onClick={() => {
                clearLiquify();
                setActiveTool("move");
              }}
              className="px-3 py-1 bg-neutral-700 rounded"
            >
              Cancel
            </button>
          </>
        )}

        <label className="px-2 py-1 bg-secondary rounded hover:bg-accent cursor-pointer">
          Open
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              const layer = await createRasterLayerFromFile(file);
              addNewLayer(layer);
              pushHistory("Open image");
            }}
          />
        </label>

        <label className="px-2 py-1 bg-secondary rounded hover:bg-accent cursor-pointer">
          Import
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              const layer = await createRasterLayerFromFile(file);
              addNewLayer(layer);
              pushHistory("Import image");
            }}
          />
        </label>

        <button
          onClick={() => setExportOpen(true)}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Export
        </button>
        
        <span className="w-px h-4 bg-border mx-1" />

        <button
          onClick={handleCopy}
          className={`px-2 py-1 rounded ${
            selectionExists
              ? "bg-secondary hover:bg-accent"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
          disabled={!selectionExists}
        >
          Copy
        </button>

        <button
          onClick={handlePaste}
          className={`px-2 py-1 rounded ${
            clipboardState
              ? "bg-secondary hover:bg-accent"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
          disabled={!clipboardState}
        >
          Paste
        </button>

        <button
          onClick={handleDeselect}
          className={`px-2 py-1 rounded ${
            selectionExists
              ? "bg-secondary hover:bg-accent"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
          disabled={!selectionExists}
        >
          Deselect
        </button>
        
        <span className="w-px h-4 bg-border mx-1" />
        
        <button
          onClick={async () => {
            if (document) {
                const canvas = document.createElement("canvas");
                canvas.width = 160;
                canvas.height = (document.meta.height / document.meta.width) * 160;
                const ctx = canvas.getContext("2d")!;
                await renderDocument(ctx, document, null, 0);
                saveAutosave(document);
            }
          }}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Save Now
        </button>

        <button
          onClick={() => {
            if (confirm("Are you sure you want to reset the project? All unsaved changes will be lost.")) {
              clearAutosave();
              location.reload();
            }
          }}
          className="px-2 py-1 bg-destructive/80 text-destructive-foreground rounded hover:bg-destructive"
        >
          Reset
        </button>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-muted-foreground">Zoom:</span>
        <span className="font-medium">{(zoom * 100).toFixed(0)}%</span>
        <button
          onClick={() => setZoom(1)}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Reset
        </button>
      </div>
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
