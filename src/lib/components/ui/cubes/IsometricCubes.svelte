<script lang="ts">
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils';
	import { createIsometricScene } from './isometricScene';
	import type { IsometricCubesProps } from './types';

	let {
		className,
		cellSize = 150,
		gap = 0.025,
		topColor = '#fafaf9',
		leftColor = '#e7e5e4',
		rightColor = '#d6d3d1',
		amplitude = 0.7,
		speed = 7,
		damping = 0.08,
		idleRipples = true,
		idleDelay = 1.5,
		glowColor = '#a8a29e',
		glow = 0.5
	}: IsometricCubesProps = $props();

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

		const scene = createIsometricScene(canvas, container, {
			cellSize,
			gap,
			topColor,
			leftColor,
			rightColor,
			amplitude,
			speed,
			damping,
			idleRipples: idle,
			idleDelay,
			glowColor,
			glow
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
	style:background-color={topColor}
>
	<canvas bind:this={canvas} class="block h-full w-full"></canvas>
</div>