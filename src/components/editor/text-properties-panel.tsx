import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TextPropertiesPanel() {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Text Properties</h3>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="font-family">Font Family</Label>
          <Select defaultValue="inter">
            <SelectTrigger id="font-family">
              <SelectValue placeholder="Select font" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inter">Inter</SelectItem>
              <SelectItem value="source-code-pro">Source Code Pro</SelectItem>
              <SelectItem value="arial">Arial</SelectItem>
              <SelectItem value="helvetica">Helvetica</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="font-size">Font Size</Label>
            <Input id="font-size" type="number" defaultValue="16" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="font-weight">Font Weight</Label>
            <Select defaultValue="400">
              <SelectTrigger id="font-weight">
                <SelectValue placeholder="Select weight" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="400">Regular</SelectItem>
                <SelectItem value="500">Medium</SelectItem>
                <SelectItem value="600">Semi-Bold</SelectItem>
                <SelectItem value="700">Bold</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="font-color">Color</Label>
          <div className="flex items-center gap-2">
            <Input id="font-color" defaultValue="#000000" className="flex-1" />
            <div
              className="w-8 h-8 rounded-md border"
              style={{ backgroundColor: "#000000" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
