// Placeholder for the base tool class
export abstract class ToolBase {
  abstract name: string;
  abstract onMouseDown(): void;
  abstract onMouseUp(): void;
  abstract onMouseMove(): void;
}
