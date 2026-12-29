import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const files = [
  'design-system/base/colors.css',
  'design-system/base/radius.css',
  'design-system/base/spacing.css',
  'design-system/base/shadows.css',
  'design-system/base/typography.css',

  'design-system/tokens/button.css',
  'design-system/tokens/form-control.css',

  'design-system/components/button.css',
  'design-system/components/form-control.css',
  'design-system/components/pagination.css',

  'styles/component/product-list.css',
];

const output = path.join(root, 'styles/styles.css');

const css = files
  .map((file) => fs.readFileSync(path.join(root, file), 'utf8'))
  .join('\n\n');

fs.writeFileSync(output, css);

console.log('CSS bundle generated successfully.');