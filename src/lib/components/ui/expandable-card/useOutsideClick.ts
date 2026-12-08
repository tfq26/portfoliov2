/**
 * Svelte action equivalent of the source's `useOutsideClick` hook.
 * Calls the callback when a mousedown or touchstart lands outside the node.
 */
export function useOutsideClick(node: HTMLElement, callback: (event: Event) => void) {
	let currentCallback = callback;

	const listener = (event: Event) => {
		const target = event.target;
		if (!(target instanceof Node)) return;
		if (!node.contains(target)) currentCallback(event);
	};

	document.addEventListener('mousedown', listener);
	document.addEventListener('touchstart', listener);

	return {
		update(nextCallback: (event: Event) => void) {
			currentCallback = nextCallback;
		},
		destroy() {
			document.removeEventListener('mousedown', listener);
			document.removeEventListener('touchstart', listener);
		}
	};
}