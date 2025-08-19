import { animate } from "motion/react";

export const ANIMATION_CONFIG = {
  duration: 0.8,
  easing: "easeOut",
  easeInOut: "easeInOut",
  instantDuration: 0,
  scales: {
    hidden: 0.15,
    small: 0.45,
    big: 0.8,
    full: 1
  }
} as const;

export const slideAnimations = {
  moveToHiddenLeft: (element: HTMLElement, options: { instant?: boolean } = {}) => {
    const slideWidth = element.offsetWidth;
    const duration = options.instant ? ANIMATION_CONFIG.instantDuration : ANIMATION_CONFIG.duration;

    return animate(element, {
      left: `-${slideWidth}px`,
      scale: ANIMATION_CONFIG.scales.hidden,
      opacity: options.instant ? 0 : 1
    }, {
      duration,
      ease: ANIMATION_CONFIG.easeInOut
    });
  },

  moveToSmallPosition: (element: HTMLElement, options: { instant?: boolean } = {}) => {
    const duration = options.instant ? ANIMATION_CONFIG.instantDuration : ANIMATION_CONFIG.duration;

    return animate(element, {
      left: "0px",
      scale: ANIMATION_CONFIG.scales.small,
      opacity: 1
    }, {
      duration,
      ease: ANIMATION_CONFIG.easing
    });
  },

  moveToBigPosition: (element: HTMLElement, screenWidth: number, options: { instant?: boolean } = {}) => {
    const scale = ANIMATION_CONFIG.scales.big;
    const slideWidth = element.offsetWidth;
    const targetPos = screenWidth - (slideWidth * scale);
    const duration = options.instant ? ANIMATION_CONFIG.instantDuration : ANIMATION_CONFIG.duration;

    return animate(element, {
      left: `${targetPos}px`,
      scale,
      opacity: 1
    }, {
      duration,
      ease: ANIMATION_CONFIG.easing
    });
  },

  moveToOffscreenRight: (element: HTMLElement, screenWidth: number, options: { instant?: boolean } = {}) => {
    const duration = options.instant ? ANIMATION_CONFIG.instantDuration : ANIMATION_CONFIG.duration;

    return animate(element, {
      left: `${screenWidth}px`,
      scale: ANIMATION_CONFIG.scales.full,
      opacity: 1
    }, {
      duration,
      ease: options.instant ? ANIMATION_CONFIG.easing : ANIMATION_CONFIG.easeInOut
    });
  }
};
