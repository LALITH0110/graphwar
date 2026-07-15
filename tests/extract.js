// Pulls the game's <script> out of index.html so Node can require the pure
// logic (parser, physics, AI, sketch fitting) for testing.
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const m = src.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error('no <script> block found in index.html'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'gw.js'), m[1]);
console.log('extracted tests/gw.js');
