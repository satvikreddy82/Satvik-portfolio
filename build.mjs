/*
 * BUILD CHECK: Vercel serves the ready-to-use HTML, CSS, JS and image from public/.
 * No bundler is required; this verifies the essential source files are in place.
 */
import { access } from 'node:fs/promises';
const assets = [
  'index.html', 'style.css', 'satvik.webp', 'theme.js',
  'links.js', 'motion.js', 'project-carousel.js', 'ui.js'
];
await Promise.all(assets.map(name => access(new URL('./public/' + name, import.meta.url))));
console.log('Portfolio build ready: public/');
