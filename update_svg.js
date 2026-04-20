const fs = require('fs');
let svg = fs.readFileSync('public/roadmap-path.svg', 'utf8');

// Replace all hex codes except black, extremely dark ones, or white/light gray
// The dashes seem to be mostly #303030 up to #7F7F7F as seen from grep. Let's replace anything from #333333 to #999999.
svg = svg.replace(/fill="#[3-9A][0-9A-Fa-f]{5}"/g, 'fill="#FFFFFF"');
svg = svg.replace(/fill="#[2][A-Fa-f][0-9A-Fa-f]{4}"/g, 'fill="#FFFFFF"'); // #2A... etc
svg = svg.replace(/fill="#[2][5-9][0-9A-Fa-f]{4}"/g, 'fill="#FFFFFF"');

fs.writeFileSync('public/roadmap-path.svg', svg);
console.log('Done!');
