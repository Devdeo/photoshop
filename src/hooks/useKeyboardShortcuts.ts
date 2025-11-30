
"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import { clearSelection } from "@/core/selection/selectionState";
import { useGuideStore } from "@/state/useGuideStore";

type TogglePaletteFn = () => void;

export default function useKeyboardShortcuts(togglePalette: TogglePaletteFn) {
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      // Ignore shortcuts if input is focused
      const activeEl = document.activeElement;
      if (
        activeEl?.tagName === "INPUT" ||
        activeEl?.tagName === "TEXTAREA"
      ) {
        // Allow escape from inputs
        if (e.key.toLowerCase() === "escape") {
            (activeEl as HTMLElement).blur();
            clearSelection();
            setActiveTool("move");
        }
        return;
      }

      const key = e.key.toLowerCase();
      const isCmd = e.metaKey || e.ctrlKey;

      if (isCmd && key === "r") {
        e.preventDefault();
        useGuideStore.getState().toggleRulers();
      }
      
      // Command Palette: Ctrl/Cmd + K
      if (isCmd && key === "k") {
        e.preventDefault();
        togglePalette();
        return;
      }

      // Undo / Redo
      if (isCmd && key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if ((isCmd && key === "z" && e.shiftKey) || (isCmd && key === "y")) {
        e.preventDefault();
        redo();
        return;
      }

      // Zoom
      if (isCmd && (key === "=" || key === "+")) {
        e.preventDefault();
        setZoom(Math.min(zoom * 1.1, 8));
        return;
      }
      if (isCmd && key === "-") {
        e.preventDefault();
        setZoom(Math.max(zoom / 1.1, 0.1));
        return;
      }
      if (isCmd && key === "0") {
        e.preventDefault();
        setZoom(1);
        return;
      }

      // Deselect: Esc
      if (key === "escape") {
        clearSelection();
        useEditorStore.setState({ selectionPath: null });
        setActiveTool("move");
        return;
      }

      // Tool shortcuts (no modifiers)
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (key) {
        case "v":
          setActiveTool("move");
          break;
        case "b":
          setActiveTool("brush");
          break;
        case "e":
          setActiveTool("eraser");
          break;
        case "s":
          setActiveTool("clone");
          break;
        case "j":
          setActiveTool("heal");
          break;
        case "t":
          setActiveTool("text");
          break;
        case "u":
          setActiveTool("shape");
          break;
        case "m":
          setActiveTool("rectSelect");
          break;
        case "l":
          setActiveTool("lasso");
          break;
        case "c":
          setActiveTool("crop");
          break;
        case "p":
          setActiveTool("pen");
          break;
        case "a":
          setActiveTool("pathSelect");
          break;
        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, zoom, setZoom, setActiveTool, togglePalette]);
}
