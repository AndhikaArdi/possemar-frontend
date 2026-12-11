export const LEBAR_DESKTOP = 1024;

export const layarDesktop = () =>
  window.matchMedia?.(`(min-width: ${LEBAR_DESKTOP}px)`).matches ?? true;

// Di bawah lebar ini (HP), deretan filter admin dilipat jadi satu tombol "Filter (n)" (FilterLipat)
export const LEBAR_FILTER_LEBAR = 768;

// true bila layar >= lebar px; jsdom tanpa matchMedia dianggap layar lebar
export const layarMinimal = (lebar) =>
  window.matchMedia?.(`(min-width: ${lebar}px)`).matches ?? true;
