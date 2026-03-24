import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: './tests.front',
	use: {
		baseURL: 'http://localhost:3001',
	},
});