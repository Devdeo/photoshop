import type { DocumentState, GroupLayer } from "./types";

export function createGroup(name = "Group"): GroupLayer {
  return {
    id: "group-" + crypto.randomUUID().slice(0,6),
    type: "group",
    name,
    visible: true,
    opacity: 1,
    blendMode: 'normal',
    childrenIds: [],
    collapsed: false,
    position: {x: 0, y: 0},
    size: {width: 0, height: 0},
    rotation: 0,
    styles: {}
  };
}

export function insertIntoGroup(doc: DocumentState, groupId: string, layerId: string) {
  const group = doc.layers[groupId] as GroupLayer;
  if (!group || group.type !== "group") return doc;

  group.childrenIds.push(layerId);
  return {...doc};
}

export function ungroup(doc: DocumentState, groupId: string): DocumentState {
  const group = doc.layers[groupId] as GroupLayer;
  if (!group || group.type !== "group") return doc;

  const index = doc.layerOrder.indexOf(groupId);
  if (index !== -1) {
    // put layers back into document order at same position
    doc.layerOrder.splice(index, 1, ...group.childrenIds);
    delete doc.layers[groupId];
  }
  return {...doc};
}
