import { useSyncExternalStore } from 'react';
import type { PartId } from '../config/watch';

/**
 * Estado compartido entre el visor 3D y el resto de la página
 * (por ejemplo, "Ver en 3D" desde las especificaciones).
 */
interface ViewerState {
  selected: PartId | null;
  hovered: PartId | null;
  /** Se incrementa cada vez que otra sección pide mostrar una pieza en el visor. */
  focusRequest: { part: PartId; id: number } | null;
}

let state: ViewerState = { selected: null, hovered: null, focusRequest: null };
const listeners = new Set<() => void>();

function set(patch: Partial<ViewerState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const viewerStore = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  select: (part: PartId | null) => set({ selected: part }),
  hover: (part: PartId | null) => set({ hovered: part }),
  focus: (part: PartId) => set({ focusRequest: { part, id: (state.focusRequest?.id ?? 0) + 1 } }),
  /** Al entrar a la página de otro reloj: sin selección ni pedidos pendientes. */
  reset: () => set({ selected: null, hovered: null, focusRequest: null }),
};

export function useViewerState<T>(selector: (s: ViewerState) => T): T {
  return useSyncExternalStore(viewerStore.subscribe, () => selector(state), () => selector(state));
}
