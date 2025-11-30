// src/components/editor/TopBar/TopBar.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import { useHistoryStore } from "@/state/useHistoryStore";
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
import { getDisplacement, clearLiquify } from "@/core/liquify/liquifyState";
import { applyLiquifyToBitmap } from "@/core/liquify/liquifyEngine";
import { getBitmap, setBitmap } from "@/core/rendering/bitmapStore";
import ExportDialog from "../ExportDialog";
import { renderDocument } from "@/core/rendering/renderer";
import { Button } from "@/components/ui/button";


export function TopBar() {
  const { undo, redo, pushHistory } = useHistoryStore.getState();
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);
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

  async function handlePaste() {
    if (!document) return;
    pushHistory("Paste");
    const newDoc = await pasteClipboardAsNewLayer(document);
    if (!newDoc) return;
    setDocument(newDoc);
  }

  function handleDeselect() {
    clearSelection();
    useEditorStore.setState({ selectionPath: null });
  }

  const selectionExists = !!getSelectionMask() && !!selectionPath;

  return (
    <div className="h-10 border-b border-neutral-800 bg-neutral-950 flex items-center justify-between px-3 gap-3">
      {/* Left */}
      <div className="flex items-center gap-3 text-sm">
        <span className="font-semibold text-neutral-300">Pixflow</span>
        <span className="text-xs text-neutral-500">
          {document ? document.meta.name : "Loading..."}
        </span>
      </div>

      {/* Center */}
      <div className="flex items-center gap-2 text-xs">
        <Button
          onClick={undo}
          variant="secondary"
          size="sm"
        >
          Undo
        </Button>
        <Button
          onClick={redo}
          variant="secondary"
          size="sm"
        >
          Redo
        </Button>

        <span className="w-px h-4 bg-neutral-700 mx-1" />

        {activeTool === "crop" && (
          <>
            <Button
              onClick={() => {
                const crop = getCropBox();
                if (!crop || !document) return;

                pushHistory("Crop Document");
                const newDoc = applyCropToDocument(document, crop);
                setDocument(newDoc);
                clearCrop();
                setActiveTool("move");
              }}
              variant="primary"
              size="sm"
            >
              Apply Crop
            </Button>

            <Button
              onClick={() => {
                clearCrop();
                setActiveTool("move");
              }}
              variant="secondary"
              size="sm"
            >
              Cancel
            </Button>
          </>
        )}
        
        {activeTool === "liquify" && (
          <>
            <Button
              onClick={() => {
                const disp = getDisplacement();
                if (!disp || !document || !activeLayerId) return;
        
                const layer = document.layers[activeLayerId];
                if (layer.type !== 'raster') return;
                
                const bmp = getBitmap(layer.bitmapId);
                if (!bmp) return;
        
                pushHistory("Liquify");
                const out = applyLiquifyToBitmap(bmp, disp);
                setBitmap(layer.bitmapId, out);
        
                clearLiquify();
                setDocument({ ...document });
                setActiveTool("move");
              }}
              variant="primary"
              size="sm"
            >
              Apply
            </Button>
        
            <Button
              onClick={() => {
                clearLiquify();
                setActiveTool("move");
              }}
              variant="secondary"
              size="sm"
            >
              Cancel
            </Button>
          </>
        )}

        <Button variant="secondary" size="sm" asChild>
          <label className="cursor-pointer">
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
        </Button>

        <Button
          onClick={() => setExportOpen(true)}
          variant="secondary"
          size="sm"
        >
          Export
        </Button>
        
        <span className="w-px h-4 bg-neutral-700 mx-1" />

        <Button
          onClick={handleCopy}
          variant="secondary"
          size="sm"
          disabled={!selectionExists}
        >
          Copy
        </Button>

        <Button
          onClick={handlePaste}
          variant="secondary"
          size="sm"
          disabled={!clipboardState}
        >
          Paste
        </Button>

        <Button
          onClick={handleDeselect}
          variant="secondary"
          size="sm"
          disabled={!selectionExists}
        >
          Deselect
        </Button>
        
        <span className="w-px h-4 bg-neutral-700 mx-1" />
        
        <Button
          onClick={async () => {
            if (document) {
                saveAutosave(document);
            }
          }}
          variant="secondary"
          size="sm"
        >
          Save
        </Button>

        <Button
          onClick={() => {
            if (confirm("Are you sure you want to reset the project? All unsaved changes will be lost.")) {
              clearAutosave();
              location.reload();
            }
          }}
          variant="danger"
          size="sm"
        >
          Reset
        </Button>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-neutral-500">Zoom:</span>
        <span className="font-medium text-neutral-300">{(zoom * 100).toFixed(0)}%</span>
        <Button
          onClick={() => setZoom(1)}
          variant="secondary"
          size="sm"
        >
          Reset
        </Button>
      </div>
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
