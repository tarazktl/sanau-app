// capacitor.config.ts
import type { CapacitorConfig } from '@capacitor/cli';

const isProd = process.env.APP_ENV === 'production';

const config: CapacitorConfig = {
	appId: 'com.sanau.app',
	appName: 'Sanau',
	// можно вообще убрать строку ниже, тогда будет дефолтное 'www'
	webDir: 'out',

	// server: isProd
	// 	? {
	// 			url: 'http://89.218.1.74:30011', // БЕЗ /auth/sign-in
	// 			cleartext: true, // т.к. http
	// 			allowNavigation: ['89.218.1.74'],
	// 		}
	// 	: {
	// 			url: 'http://192.168.0.105:3000', // локальный дев-сервер
	// 			cleartext: true,
	// 			allowNavigation: ['192.168.0.105'],
	// 		},
	server: {
		url: 'http://89.218.1.74:30011', // БЕЗ /auth/sign-in
		cleartext: true, // т.к. http
		allowNavigation: ['89.218.1.74'],
	},
};

export default config;
