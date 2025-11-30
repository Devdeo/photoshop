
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileDown, FileUp, FolderOpen, PlusSquare } from "lucide-react";
import { saveProject } from "@/core/file/projectSerializer";
import { openProject } from "@/core/file/projectOpener";
import { RightPanels } from "../RightPanels";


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

  const handleOpenProject = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const newDoc = await openProject(file);
        setDocument(newDoc);
        pushHistory("Open Project");
      } catch (e) {
        console.error("Failed to open project:", e);
        // Maybe show a toast to the user
      }
    }
  };

  const handleImportImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const layer = await createRasterLayerFromFile(file);
    addNewLayer(layer);
    pushHistory("Import image");
  };


  return (
    <div className="h-10 border-b border-neutral-800 bg-neutral-950 flex items-center justify-between px-3 gap-3">
      {/* Left */}
      <div className="flex items-center gap-2 text-sm flex-shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="font-semibold text-neutral-300">Pixflow</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => document && saveProject(document)}>
              <FileDown className="mr-2 h-4 w-4" />
              Save Project
            </DropdownMenuItem>
            <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
               <label className="flex items-center cursor-pointer">
                <FolderOpen className="mr-2 h-4 w-4" />
                Open Project
                <input type="file" accept=".pfxproj,application/x-pixflow-project" className="hidden" onChange={handleOpenProject} />
              </label>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
               <label className="flex items-center cursor-pointer">
                <PlusSquare className="mr-2 h-4 w-4" />
                Import Image
                <input type="file" accept="image/*" className="hidden" onChange={handleImportImage} />
              </label>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setExportOpen(true)}>
              <FileUp className="mr-2 h-4 w-4" />
              Export
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="text-xs text-neutral-500 truncate hidden sm:block">
          {document ? document.meta.name : "Loading..."}
        </span>
      </div>

      {/* Center */}
      <div className="flex items-center gap-2 text-xs overflow-x-auto no-scrollbar">
        <Button onClick={undo} variant="secondary" size="sm">
          Undo
        </Button>
        <Button onClick={redo} variant="secondary" size="sm">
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
      <div className="flex items-center gap-2 text-xs flex-shrink-0">
        <div className="hidden sm:flex items-center gap-2">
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
        <RightPanels />
      </div>
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
