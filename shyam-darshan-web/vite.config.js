import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const publicFiles = [
  '/manifest.webmanifest',
  '/icons/favicon.png',
  '/icons/brand-mark.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

function offlineApp() {
  return {
    name: 'shyam-offline-app',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const files = [
        '/index.html',
        ...publicFiles,
        ...Object.keys(bundle)
          .filter((name) => name !== 'index.html' && !name.endsWith('.map'))
          .map((name) => '/' + name)
      ];
      const worker = readFileSync(new URL('./src/service-worker.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(worker);
      for (const file of publicFiles)
        hash.update(readFileSync(new URL('./public' + file, import.meta.url)));
      for (const entry of Object.values(bundle)) {
        hash.update(entry.type === 'chunk' ? entry.code : entry.source);
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: worker
          .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 16))
          .replace('__PRECACHE_FILES__', JSON.stringify([...new Set(files)]))
      });
    }
  };
}

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  plugins: [offlineApp()]
});
