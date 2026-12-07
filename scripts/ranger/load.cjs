// Loads the Valley Ranger parts with no DOM, the way the page does (scripts sharing one global VR).
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '../../public/materials/sci7-ranger');
module.exports = function load(parts) {
  const ctx = { console, Math, JSON };
  vm.createContext(ctx);
  for (const p of parts || ['regions.js', 'species.js', 'signs.js', 'stateart.js', 'model.js', 'world.js'])
    vm.runInContext(fs.readFileSync(path.join(DIR, p), 'utf8'), ctx, { filename: p });
  return ctx.VR;
};
