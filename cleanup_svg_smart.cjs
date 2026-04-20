const fs = require('fs');
const path = 'public/roadmap-path.svg';
let svg = fs.readFileSync(path, 'utf8');

// 1. Remove the bold strokes we added to white fills.
let fixedSvg = svg.replace(/stroke="#FFFFFF" stroke-width="2"/g, '');

// 2. Identify the "dots" vs "dashes" vs "borders".
// Looking at the SVG, paths that are very simple (few coordinates) are likely dots.
// Paths that form long lines or closed loops for the road are borders.
// We want to turn the "noise dots" into something invisible (near-black) and the borders to a subtle white/grey.

const pathRegex = /<path([^>]+)fill="#FFFFFF"([^>]*)\/>/g;
const processedSvg = fixedSvg.replace(pathRegex, (match, before, after) => {
    // Check the path data 'd="..."'
    const dMatch = before.match(/d="([^"]+)"/) || after.match(/d="([^"]+)"/);
    if (!dMatch) return match;

    const d = dMatch[1];

    // Heuristic:
    // Noise dots are usually very small path strings.
    // Road borders are usually large path strings.
    // Dashes are medium.

    if (d.length < 50) {
        // Likely a noise dot. Make it invisible.
        return match.replace('fill="#FFFFFF"', 'fill="#000000"');
    }

    if (d.length > 500) {
        // Likely a road border. Make it "normal" (subtle light grey/white).
        // Original was likely around #FFFFFF but the stroke made it look thick.
        // We removed the stroke already. Let's make it a bit more subtle than pure white if it's the border.
        return match.replace('fill="#FFFFFF"', 'fill="rgba(255,255,255,0.7)"');
    }

    // Medium length paths are likely the dashes. Keep them pure white.
    return match;
});

fs.writeFileSync(path, processedSvg);
console.log('SVG cleanup complete.');
