// Small loader for repository-only SEO checks. Uses the pinned TypeScript dependency.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, parent, ...args);
};
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText, file);
}

// Node-only SEO checks render React components without Next's CSS Modules loader.
// Expose deterministic class names for .module.css; production CSS is still compiled by Next.
require.extensions['.css'] = (module, file) => {
  if (!file.endsWith('.module.css')) throw new Error('Unexpected global CSS import in SEO checks: ' + file);
  const classes = Object.create(null);
  for (const match of fs.readFileSync(file, 'utf8').matchAll(/\.([A-Za-z_][\w-]*)\s*(?=[\s,{.:#>+~\[])/g)) {
    classes[match[1]] = match[1];
  }
  module.exports = classes;
};
