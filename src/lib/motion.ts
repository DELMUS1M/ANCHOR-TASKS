import type { Transition } from "motion/react";

// Snappy iOS spring for segmented controls, toggles, pills (critically damped, zero wobble)
export const iosSpringSnappy: Transition = {
  type: "spring",
  stiffness: 480,
  damping: 38,
  mass: 0.85,
};

// Fluid iOS sheet / modal / drawer expansion spring
export const iosSpringSheet: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 34,
  mass: 1,
};

// Gentle cross-view / Focus Lock morph
export const iosSpringFocus: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 30,
  mass: 1,
};
