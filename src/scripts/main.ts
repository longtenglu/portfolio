import { initCaptionDemo } from "./caption-demo";
import { initPublicity } from "./publicity";
import { initScroll } from "./scroll";
import {
  initAnchors,
  initCaseToggles,
  initCopy,
  initCursor,
  initHeader,
  initLegacyHashRedirect,
  initMenu,
  initResumeSwitcher,
  initReveals,
} from "./ui";
import { initVideos } from "./videos";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

initLegacyHashRedirect();
initScroll(reducedMotion);
initHeader();
initMenu();
initAnchors();
initReveals(reducedMotion);
initCaseToggles();
initResumeSwitcher();
initCopy();
initVideos(finePointer);
initPublicity();
initCaptionDemo(reducedMotion);
initCursor(finePointer, reducedMotion);
