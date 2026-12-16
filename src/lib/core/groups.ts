// Shared contracts between Vue components: panel groups, vector fields, checkbox paint.

export const PANEL_GROUP_KEY = Symbol("bui-panel-group");
export const VECTOR_GROUP_KEY = Symbol("bui-vector-group");

export interface BuiPanelApi {
  setCollapsed: (v: boolean, opts?: { animate?: boolean; notify?: boolean }) => void;
  get collapsed(): boolean;
}

export interface BuiVectorGroup {
  register: (index: number, api: any) => void;
  unregister: (index: number) => void;
  getApis: () => any[];
  getValues: () => number[];
  setValues: (vals: number[]) => void;
}
