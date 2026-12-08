<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils';
	import { createPerspectiveScene } from './perspectiveScene';
	import type { PerspectiveCubesProps } from './types';

	let {
		className,
		gridSize = 44,
		gap = 0.08,
		baseColor = '#2a2a30',
		waveColor = '#ff6a2b',
		backgroundColor = '#0b0b0d',
		glow = 0.9,
		amplitude = 0.5,
		tilt = 0.7,
		idleRipples = true
	}: PerspectiveCubesProps = $props();

	let container = $state<HTMLDivElement>();
	let canvas = $state<HTMLCanvasElement>();
	let reduceMotion = $state(false);
	let isVisible = $state(true);
	let updateScene: ((delta: number) => void) | null = null;

	const idle = $derived(idleRipples && !reduceMotion);

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const handleChange = (event: MediaQueryListEvent) => {
			reduceMotion = event.matches;
		};
		media.addEventListener('change', handleChange);
		return () => media.removeEventListener('change', handleChange);
	});

	onMount(() => {
		if (!container) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				isVisible = entry.isIntersecting;
			},
			{ rootMargin: '120px' }
		);
		observer.observe(container);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (!canvas || !container) return;

		const scene = createPerspectiveScene(canvas, container, {
			gridSize,
			gap,
			baseColor,
			waveColor,
			backgroundColor,
			glow,
			amplitude,
			tilt,
			idleRipples: idle
		});
		updateScene = scene.update;

		return () => {
			updateScene = null;
			scene.dispose();
		};
	});

	onMount(() => {
		let frame = 0;
		let previous = performance.now();
		const animate = (now: number) => {
			const delta = Math.min((now - previous) / 1000, 0.1);
			previous = now;
			if (isVisible) updateScene?.(delta);
			frame = requestAnimationFrame(animate);
		};
		frame = requestAnimationFrame(animate);
		return () => cancelAnimationFrame(frame);
	});
</script>

<div
	bind:this={container}
	aria-hidden="true"
	class={cn('absolute inset-0 overflow-hidden', className)}
	style:background-color={backgroundColor}
>
	<canvas bind:this={canvas} class="block h-full w-full outline-none"></canvas>
</div>