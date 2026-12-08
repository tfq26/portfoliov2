export type Theme = 'light' | 'dark';

let current = $state<Theme>('dark');

function applyTheme(theme: Theme, persist = true) {
	current = theme;
	if (typeof document === 'undefined') return;
	const isDark = theme === 'dark';
	document.documentElement.classList.toggle('dark', isDark);
	document.documentElement.style.colorScheme = theme;
	if (persist) {
		try {
			localStorage.setItem('theme', theme);
		} catch {
			// Ignore storage errors in restricted contexts
		}
	}
}

export const theme = {
	get current(): Theme {
		return current;
	},
	init() {
		if (typeof document === 'undefined') return;
		const isDark = document.documentElement.classList.contains('dark');
		current = isDark ? 'dark' : 'light';
	},
	toggle() {
		applyTheme(current === 'dark' ? 'light' : 'dark');
	},
	set(next: Theme) {
		applyTheme(next);
	}
};
