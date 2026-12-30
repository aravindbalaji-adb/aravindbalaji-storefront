import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const files = [
  // Base tokens
  'design-system/tokens/base/colors.css',
  'design-system/tokens/base/radius.css',
  'design-system/tokens/base/spacing.css',
  'design-system/tokens/base/shadows.css',
  'design-system/tokens/base/typography.css',

  // Component tokens
  'design-system/tokens/components/button.css',
  'design-system/tokens/components/form-control.css',

  // UI components
  'design-system/components/ui/button.css',
  'design-system/components/ui/form-control.css',
  'design-system/components/ui/pagination.css',
];

const source = path.join(root, 'styles/styles.source.css');
const output = path.join(root, 'styles/styles.css');

function readCSS(file) {
  const filePath = path.join(root, file);

  if (!fs.existsSync(filePath)) {
    throw new Error(`CSS file not found: ${file}`);
  }

  return fs.readFileSync(filePath, 'utf8');
}

// Combine design-system files
const designSystemCSS = files
  .map((file) => readCSS(file))
  .join('\n\n');

// Preserve original global CSS
let globalCSS = fs.readFileSync(source, 'utf8');

// Remove design-system import because files are bundled above
globalCSS = globalCSS.replace(
  /@import\s+(?:url\(\s*)?["']\.\.\/design-system\/index\.css["']\s*\)?\s*;/g,
  '',
);

// Generate complete CSS
const css = `${designSystemCSS}\n\n${globalCSS}`;

fs.writeFileSync(output, css, 'utf8');
