const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
if (!fs.existsSync(path.join(root, 'dist/manifest.json'))) throw new Error('Run npm run build first.');
const result = spawnSync('powershell.exe', ['-NoProfile', '-Command',
  'Compress-Archive -Path (Join-Path $env:TENSAI_MANDARIN_ROOT "dist/*") -DestinationPath (Join-Path $env:TENSAI_MANDARIN_ROOT "Tensai Typemaster Mandarin ver.zip") -Force',
], { stdio: 'inherit', env: { ...process.env, TENSAI_MANDARIN_ROOT: root } });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
