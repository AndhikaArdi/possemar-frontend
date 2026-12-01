export const LEBAR_DESKTOP = 1024;

export const layarDesktop = () =>
  window.matchMedia?.(`(min-width: ${LEBAR_DESKTOP}px)`).matches ?? true;
