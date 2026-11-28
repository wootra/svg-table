import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import solidJs from '@astrojs/solid-js';

// https://astro.build/config
export default defineConfig({
	integrations: [
		react({
			include: ['**/*.tsx', '**/*.ts'],
			exclude: ['**/solid.*', '**/solid/*', '**/*-solid/**/*.*'],
		}),
		mdx({
			
		}),
		solidJs({
			include: ['**/solid.*', '**/solid/*', '**/*-solid/**/*.*'],
		}),
		sitemap(),
	],
	site: 'https://svg-table.sh-jun.com',
	vite: {
		optimizeDeps: {
			// `react-code-blocks` ships ESM that imports the CommonJS `lowlight` package.
			// Pre-bundling both keeps the CJS default-export interop working in dev.
			include: ['react-code-blocks', 'react-code-blocks > react-syntax-highlighter'],
		},
	},
});
