import { create } from "zustand";

// Transient store for scroll-driven field values. Nothing reads this through
// the React hook form, so updating it never triggers a re-render. Consumers
// read imperatively:
//   - the shader reads getState().progress inside useFrame
//   - ToolConvergence subscribes and mutates the DOM directly
// The single scroll driver (in the Home page) writes to it, rAF-throttled.
export const useFieldStore = create(() => ({
  progress: 0.04, // 0.04 scattered → 1 fully converged
  index: -1, // continuous tool index, -1 before the pinned zone
  invalidate: null, // set by the Canvas so the driver can request a frame
  dim: 1, // 1 = full brightness, <1 dims the whole field (orb + bloom)
}));

export const setFieldState = (progress, index) =>
  useFieldStore.setState({ progress, index });

// Sections where the converged orb overlaps centered copy (Philosophy,
// ProductSequence) request dimming while in view. Ref-counted so overlapping
// requesters don't clobber each other; the field brightens again once every
// requester has left the viewport.
const DIM_LEVEL = 0.18;
const dimmers = new Set();
export const setDimmer = (id, active) => {
  if (active) dimmers.add(id);
  else dimmers.delete(id);
  useFieldStore.setState({ dim: dimmers.size > 0 ? DIM_LEVEL : 1 });
};
