const LIST_KEY = "pixflow-projects";

export type LocalProjectInfo = {
  id: string;
  thumbnail: string;
  updatedAt: number;
};

export function saveProjectToList(projectId: string, thumbnail: string) {
  const list = loadProjectList();

  const existingIndex = list.findIndex(p => p.id === projectId);
  if (existingIndex > -1) {
    list[existingIndex].thumbnail = thumbnail;
    list[existingIndex].updatedAt = Date.now();
  } else {
    list.unshift({
      id: projectId,
      thumbnail,
      updatedAt: Date.now(),
    });
  }

  // Keep list to a reasonable size
  if (list.length > 20) {
    list.length = 20;
  }

  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Failed to save project list to localStorage", e);
  }
}

export function loadProjectList(): LocalProjectInfo[] {
  try {
    const raw = localStorage.getItem(LIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
