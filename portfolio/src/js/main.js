// Entry point for the portfolio. scripts/build.mjs bundles this file into dist/app.js;
// the Three.js scenes are split into dist/chunks/ and loaded on demand (see scenes-loader.js).
import { splitWords, wrapButtonLabel } from './text.js';
import { initWork } from './work.js';
import { fillMarquee, initMotion } from './motion.js';
import { initExperience } from './experience.js';
import { initSmoothScroll } from './scroll.js';
import { initNavigation } from './navigation.js';
import { initDetail, openProject } from './detail.js';
import { initToolkit } from './toolkit.js';
import { initContact } from './contact.js';
import { initScenes } from './scenes-loader.js';
import { initLoader } from './loader.js';

// Start fetching the 3D chunk first so it downloads while the rest of the page is set up.
initScenes();

document.querySelectorAll('.split').forEach(splitWords);
document.querySelectorAll('.btn .t').forEach(wrapButtonLabel);
initWork(openProject);
fillMarquee();
initExperience();
initSmoothScroll();
initNavigation();
initMotion();
initDetail();
initToolkit();
initContact();
initLoader();
