// Builds dist/ from src/CustomAudioPlayer.js. Run with `npm run build`.
import { build } from 'esbuild';
import { readFile, stat } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'));
const entry = 'src/CustomAudioPlayer.js';
const banner = { js: `/*! custom-audio-player v${pkg.version} | MIT License | https://github.com/avcat/custom-audio-player */` };
const common = { bundle: true, target: 'es2022', legalComments: 'none', banner, logLevel: 'warning' };

const outputs = [
  // ES module, readable: `import CustomAudioPlayer from '…/custom-audio-player.esm.js'`.
  { ...common, entryPoints: [entry], format: 'esm', outfile: 'dist/custom-audio-player.esm.js' },
  // ES module, minified.
  { ...common, entryPoints: [entry], format: 'esm', minify: true, outfile: 'dist/custom-audio-player.esm.min.js' },
  // Classic <script>: registers the element and exposes window.CustomAudioPlayer.
  {
    ...common,
    stdin: {
      contents: "import CustomAudioPlayer from './src/CustomAudioPlayer.js';\nwindow.CustomAudioPlayer = CustomAudioPlayer;\n",
      resolveDir: '.',
      sourcefile: 'iife-entry.js',
    },
    format: 'iife',
    minify: true,
    outfile: 'dist/custom-audio-player.min.js',
  },
];

await Promise.all(outputs.map((options) => build(options)));

for (const { outfile } of outputs) {
  const { size } = await stat(outfile);
  console.log(`${outfile.padEnd(40)} ${(size / 1024).toFixed(1)} KiB`);
}
