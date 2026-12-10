const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
if (!fs.existsSync(path.join(root, 'dist/manifest.json'))) throw new Error('Run npm run build first.');
const result = spawnSync('powershell.exe', ['-NoProfile', '-Command',
  'Compress-Archive -Path (Join-Path $env:TENSAI_LIGHT_ROOT "dist/*") -DestinationPath (Join-Path $env:TENSAI_LIGHT_ROOT "Tensai Typemaster Light.zip") -Force',
], { stdio: 'inherit', env: { ...process.env, TENSAI_LIGHT_ROOT: root } });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
