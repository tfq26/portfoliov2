<script lang="ts">
	import { onMount } from 'svelte';

	let canvas = $state<HTMLCanvasElement>();

	type Star = {
		x: number;
		y: number;
		depth: number;
		size: number;
		alpha: number;
		phase: number;
	};

	type Meteor = {
		x: number;
		y: number;
		vx: number;
		vy: number;
		life: number;
	};

	onMount(() => {
		const element = canvas;
		if (!element) return;
		const context = element.getContext('2d');
		if (!context) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let width = window.innerWidth;
		let height = window.innerHeight;
		let stars: Star[] = [];
		let meteors: Meteor[] = [];
		let animationId = 0;
		let nextMeteor = performance.now() + 5000;
		let pointerX = 0;
		let pointerY = 0;
		let smoothX = 0;
		let smoothY = 0;

		const createStars = () => {
			const count = Math.min(300, Math.max(120, Math.floor((width * height) / 4800)));
			stars = Array.from({ length: count }, () => ({
				x: Math.random() * width,
				y: Math.random() * height,
				depth: 0.2 + Math.random() * 0.8,
				size: 0.35 + Math.random() * 1.25,
				alpha: 0.2 + Math.random() * 0.75,
				phase: Math.random() * Math.PI * 2
			}));
		};

		const resize = () => {
			width = window.innerWidth;
			height = window.innerHeight;
			const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
			element.width = Math.floor(width * ratio);
			element.height = Math.floor(height * ratio);
			element.style.width = `${width}px`;
			element.style.height = `${height}px`;
			context.setTransform(ratio, 0, 0, ratio, 0, 0);
			createStars();
		};

		const onPointerMove = (event: PointerEvent) => {
			pointerX = event.clientX / width - 0.5;
			pointerY = event.clientY / height - 0.5;
		};

		const draw = (time: number) => {
			context.clearRect(0, 0, width, height);
			smoothX += (pointerX - smoothX) * 0.025;
			smoothY += (pointerY - smoothY) * 0.025;

			for (const star of stars) {
				const driftX = smoothX * 26 * star.depth;
				const driftY = smoothY * 18 * star.depth;
				const twinkle = reducedMotion
					? star.alpha
					: star.alpha * (0.68 + 0.32 * Math.sin(time * 0.0012 + star.phase));

				context.beginPath();
				context.fillStyle = `rgba(226, 234, 255, ${twinkle})`;
				context.arc(star.x + driftX, star.y + driftY, star.size * star.depth, 0, Math.PI * 2);
				context.fill();
			}

			if (!reducedMotion) {
				if (time > nextMeteor) {
					const startX = width * (0.25 + Math.random() * 0.7);
					meteors.push({
						x: startX,
						y: -30 - Math.random() * height * 0.25,
						vx: -(4 + Math.random() * 3),
						vy: 5 + Math.random() * 2.5,
						life: 1
					});
					nextMeteor = time + 7000 + Math.random() * 8000;
				}

				meteors = meteors.filter((meteor) => meteor.life > 0);
				for (const meteor of meteors) {
					const tailX = meteor.x - meteor.vx * 12;
					const tailY = meteor.y - meteor.vy * 12;
					const gradient = context.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
					gradient.addColorStop(0, `rgba(239, 182, 108, ${meteor.life * 0.75})`);
					gradient.addColorStop(1, 'rgba(239, 182, 108, 0)');
					context.beginPath();
					context.strokeStyle = gradient;
					context.lineWidth = 1.1;
					context.moveTo(meteor.x, meteor.y);
					context.lineTo(tailX, tailY);
					context.stroke();
					meteor.x += meteor.vx;
					meteor.y += meteor.vy;
					meteor.life -= 0.012;
				}
			}

			if (!reducedMotion && !document.hidden) {
				animationId = requestAnimationFrame(draw);
			} else {
				animationId = 0;
			}
		};

		const restart = () => {
			if (!animationId) animationId = requestAnimationFrame(draw);
		};

		const onVisibilityChange = () => {
			if (!document.hidden) restart();
		};

		resize();
		window.addEventListener('resize', resize);
		window.addEventListener('pointermove', onPointerMove, { passive: true });
		document.addEventListener('visibilitychange', onVisibilityChange);
		draw(performance.now());

		return () => {
			window.removeEventListener('resize', resize);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('visibilitychange', onVisibilityChange);
			if (animationId) cancelAnimationFrame(animationId);
		};
});
</script>

<div class="space-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
	<canvas bind:this={canvas} class="absolute inset-0"></canvas>
	<div class="nebula nebula-one"></div>
	<div class="nebula nebula-two"></div>
	<div class="space-vignette"></div>
	<div class="orbital-grid"></div>
</div>

<style>
	.space-backdrop {
		background:
			radial-gradient(ellipse at 50% -15%, rgba(49, 59, 94, 0.32), transparent 55%),
			linear-gradient(180deg, #04060c 0%, #030407 42%, #020306 100%);
	}

	.nebula {
		position: absolute;
		border-radius: 9999px;
		filter: blur(100px);
		opacity: 0.16;
		animation: nebula-drift 18s ease-in-out infinite alternate;
	}

	.nebula-one {
		top: 18%;
		left: -16rem;
		width: 38rem;
		height: 38rem;
		background: radial-gradient(circle, rgba(108, 93, 190, 0.7), transparent 67%);
	}

	.nebula-two {
		top: 62%;
		right: -18rem;
		width: 42rem;
		height: 42rem;
		background: radial-gradient(circle, rgba(41, 105, 157, 0.65), transparent 67%);
		animation-delay: -8s;
	}

	.space-vignette {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at center, transparent 45%, rgba(0, 0, 0, 0.52) 110%);
	}

	.orbital-grid {
		position: absolute;
		inset: 0;
		opacity: 0.13;
		background-image:
			linear-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px),
			linear-gradient(90deg, rgba(255, 255, 255, 0.09) 1px, transparent 1px);
		background-size: 96px 96px;
		mask-image: radial-gradient(ellipse at 50% 32%, black, transparent 68%);
	}

	@keyframes nebula-drift {
		from {
			transform: translate3d(0, 0, 0) scale(1);
		}
		to {
			transform: translate3d(5rem, 3rem, 0) scale(1.12);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.nebula {
			animation: none;
		}
	}
</style>