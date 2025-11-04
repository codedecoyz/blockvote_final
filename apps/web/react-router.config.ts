import type { Config } from '@react-router/dev/config';

export default {
	appDirectory: './src/app',
	ssr: true,
	prerender: ['/*?'],
	// Exclude API routes from React Router handling
	routes: (defineRoutes) => {
		return defineRoutes((route) => {
			// Let Hono handle all /api/* routes
			// Only define React app routes here
			route('/', 'page.jsx', { index: true });
			route('/admin', 'admin/page.jsx');
			route('/admin/create', 'admin/create/page.jsx');
			route('/admin/edit/:id', 'admin/edit/[id]/page.jsx');
			// Catch-all for 404s, but exclude /api/*
			route('*', '__create/not-found.tsx', {
				id: '__create/not-found'
			});
		});
	},
} satisfies Config;
