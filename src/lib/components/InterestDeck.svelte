<script lang="ts">
	import { onMount } from 'svelte';
	import { theme } from '$lib/theme.svelte';

	type InterestId = 'cooking' | 'pickleball' | 'gaming';

	type Interest = {
		id: InterestId;
		index: string;
		label: string;
		title: string;
		meta: string;
		description: string;
	};

	const interests: Interest[] = [
		{
			id: 'cooking',
			index: '01',
			label: 'Culinary · Craft',
			title: 'Cooking',
			meta: 'Discipline & precision',
			description:
				'My first creative outlet. Cooking taught me discipline, patience, and attention to detail — habits that carry directly into how I build software.'
		},
		{
			id: 'pickleball',
			index: '02',
			label: 'Athletics · Rhythm',
			title: 'Pickleball',
			meta: 'Deliberate practice',
			description:
				'My favorite way to step away from the screen. It keeps me competitive and reinforces that steady improvement comes from deliberate practice.'
		},
		{
			id: 'gaming',
			index: '03',
			label: 'Systems · Play',
			title: 'Video games',
			meta: 'Worlds & mechanics',
			description:
				'Well-designed worlds shaped how I think about systems, feedback loops, and interaction design.'
		}
	];

	let order = $state<number[]>([0, 1, 2]);
	let dragX = $state(0);
	let dragY = $state(0);
	let isDragging = $state(false);
	let pointerId = $state<number | null>(null);
	let startX = 0;
	let startY = 0;
	let isFlinging = $state(false);
	let flingDir = $state(1);

	let canvasRef = $state<HTMLCanvasElement | null>(null);
	let reduceMotion = $state(false);

	const activeInterest = $derived(interests[order[0]]);

	function cycleNext(dir = 1) {
		if (isFlinging) return;
		isFlinging = true;
		flingDir = dir;
		dragX = dir * 260;
		dragY = 18;

		window.setTimeout(() => {
			order = [...order.slice(1), order[0]];
			dragX = 0;
			dragY = 0;
			isFlinging = false;
		}, reduceMotion ? 0 : 210);
	}

	function cyclePrev() {
		if (isFlinging) return;
		order = [order[order.length - 1], ...order.slice(0, -1)];
	}

	function selectByIndex(targetIdx: number) {
		const pos = order.indexOf(targetIdx);
		if (pos <= 0) return;
		order = [...order.slice(pos), ...order.slice(0, pos)];
	}

	function onPointerDown(event: PointerEvent) {
		if (isFlinging) return;
		// Avoid hijacking clicks on buttons
		if ((event.target as HTMLElement)?.closest('button')) return;
		isDragging = true;
		pointerId = event.pointerId;
		startX = event.clientX;
		startY = event.clientY;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function onPointerMove(event: PointerEvent) {
		if (!isDragging || event.pointerId !== pointerId) return;
		dragX = event.clientX - startX;
		dragY = (event.clientY - startY) * 0.25;
	}

	function onPointerUp(event: PointerEvent) {
		if (!isDragging || event.pointerId !== pointerId) return;
		isDragging = false;
		pointerId = null;

		if (Math.abs(dragX) > 75) {
			cycleNext(dragX > 0 ? 1 : -1);
		} else if (Math.abs(dragX) < 6 && Math.abs(dragY) < 6) {
			// Tap / click on the top card advances cleanly
			cycleNext(1);
		} else {
			dragX = 0;
			dragY = 0;
		}
	}

	function onPointerCancel() {
		isDragging = false;
		pointerId = null;
		dragX = 0;
		dragY = 0;
	}

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const onMedia = (e: MediaQueryListEvent) => (reduceMotion = e.matches);
		media.addEventListener('change', onMedia);
		return () => media.removeEventListener('change', onMedia);
	});

	// Procedural monochrome generative canvas for the active card
	$effect(() => {
		const canvas = canvasRef;
		if (!canvas) return;

		const currentId = activeInterest.id;
		const isDark = theme.current === 'dark';
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let frame = 0;
		let t = 0;

		const dpr = Math.min(window.devicePixelRatio || 1, 2);

		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			canvas.width = Math.round(rect.width * dpr);
			canvas.height = Math.round(rect.height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};

		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		// Persistent rally state for pickleball
		let bx = 0.28;
		let by = 0.5;
		let vx = 0.0085;
		let vy = 0.0052;
		const trail: Array<{ x: number; y: number }> = [];

		const fg = isDark ? '250, 250, 250' : '9, 9, 11';
		const bgFill = isDark ? '#111113' : '#fafafa';

		const draw = () => {
			const w = canvas.width / dpr;
			const h = canvas.height / dpr;
			if (!w || !h) return;

			ctx.fillStyle = bgFill;
			ctx.fillRect(0, 0, w, h);

			if (currentId === 'cooking') {
				// Topographic thermal wave contours
				const rows = 11;
				const cols = 42;
				for (let r = 0; r < rows; r++) {
					const baseY = h * (0.14 + (r / (rows - 1)) * 0.72);
					ctx.beginPath();
					for (let c = 0; c <= cols; c++) {
						const nx = c / cols;
						const x = nx * w;
						const wave =
							Math.sin(nx * 5.2 + t * 1.4 + r * 0.55) * 10 +
							Math.cos(nx * 9.0 - t * 0.9 + r * 0.35) * 4.5;
						const y = baseY + wave;
						if (c === 0) ctx.moveTo(x, y);
						else ctx.lineTo(x, y);
					}
					const alpha = 0.12 + (1 - Math.abs(r - (rows - 1) / 2) / (rows / 2)) * 0.38;
					ctx.strokeStyle = `rgba(${fg}, ${alpha.toFixed(3)})`;
					ctx.lineWidth = r % 3 === 0 ? 1.35 : 0.85;
					ctx.stroke();
				}

				// Rising ember/steam dots
				for (let i = 0; i < 16; i++) {
					const px = ((i * 73.1 + Math.sin(t + i) * 14) % w + w) % w;
					const py = h - (((t * 24 + i * 29) % (h + 20)) - 10);
					const radius = 1 + (i % 3) * 0.55;
					const fade = Math.max(0, Math.sin((py / h) * Math.PI));
					ctx.fillStyle = `rgba(${fg}, ${(fade * 0.55).toFixed(3)})`;
					ctx.beginPath();
					ctx.arc(px, py, radius, 0, Math.PI * 2);
					ctx.fill();
				}
			} else if (currentId === 'pickleball') {
				// Minimalist court blueprint
				const padX = w * 0.1;
				const padY = h * 0.14;
				const cw = w - padX * 2;
				const ch = h - padY * 2;

				ctx.strokeStyle = `rgba(${fg}, 0.2)`;
				ctx.lineWidth = 1;
				ctx.strokeRect(padX, padY, cw, ch);

				// Kitchen (non-volley zone) lines
				ctx.strokeStyle = `rgba(${fg}, 0.12)`;
				ctx.beginPath();
				ctx.moveTo(padX + cw * 0.34, padY);
				ctx.lineTo(padX + cw * 0.34, padY + ch);
				ctx.moveTo(padX + cw * 0.66, padY);
				ctx.lineTo(padX + cw * 0.66, padY + ch);
				// Center service lines
				ctx.moveTo(padX, padY + ch / 2);
				ctx.lineTo(padX + cw * 0.34, padY + ch / 2);
				ctx.moveTo(padX + cw * 0.66, padY + ch / 2);
				ctx.lineTo(padX + cw, padY + ch / 2);
				ctx.stroke();

				// Net line (dashed)
				ctx.save();
				ctx.setLineDash([4, 4]);
				ctx.strokeStyle = `rgba(${fg}, 0.42)`;
				ctx.beginPath();
				ctx.moveTo(w / 2, padY - 6);
				ctx.lineTo(w / 2, padY + ch + 6);
				ctx.stroke();
				ctx.restore();

				if (!reduceMotion) {
					bx += vx;
					by += vy;
					if (bx < 0.08 || bx > 0.92) {
						vx *= -1;
						bx = Math.max(0.08, Math.min(0.92, bx));
					}
					if (by < 0.12 || by > 0.88) {
						vy *= -1;
						by = Math.max(0.12, Math.min(0.88, by));
					}
					trail.push({ x: bx, y: by });
					if (trail.length > 26) trail.shift();
				}

				// Tracking paddles on left and right
				const leftPaddleY = padY + (vx < 0 ? by : 0.5 + (by - 0.5) * 0.5) * ch;
				const rightPaddleY = padY + (vx > 0 ? by : 0.5 + (by - 0.5) * 0.5) * ch;
				ctx.fillStyle = `rgba(${fg}, 0.85)`;
				ctx.fillRect(padX + 6, leftPaddleY - 14, 3, 28);
				ctx.fillRect(padX + cw - 9, rightPaddleY - 14, 3, 28);

				// Ball trajectory trail
				for (let i = 0; i < trail.length; i++) {
					const pt = trail[i];
					const ratio = (i + 1) / trail.length;
					ctx.fillStyle = `rgba(${fg}, ${(ratio * 0.35).toFixed(3)})`;
					ctx.beginPath();
					ctx.arc(padX + pt.x * cw, padY + pt.y * ch, 1.5 + ratio * 1.8, 0, Math.PI * 2);
					ctx.fill();
				}

				// Ball
				ctx.fillStyle = `rgba(${fg}, 0.95)`;
				ctx.beginPath();
				ctx.arc(padX + bx * cw, padY + by * ch, 4.2, 0, Math.PI * 2);
				ctx.fill();
			} else {
				// Procedural isometric wireframe terrain mesh (Video games / systems)
				const cols = 16;
				const rows = 10;
				const cx = w / 2;
				const cy = h * 0.56;
				const scaleX = w * 0.036;
				const scaleY = h * 0.036;

				const project = (gx: number, gy: number) => {
					const x = gx - (cols - 1) / 2;
					const y = gy - (rows - 1) / 2;
					const z =
						Math.sin(x * 0.55 + t * 1.6) * Math.cos(y * 0.55 - t * 1.1) * 1.35 +
						Math.sin((x + y) * 0.4 + t) * 0.5;
					const isoX = cx + (x - y) * scaleX * 0.95;
					const isoY = cy + (x + y) * scaleY * 0.52 - z * 11;
					return { x: isoX, y: isoY, z };
				};

				// Grid lines along X
				for (let gy = 0; gy < rows; gy++) {
					ctx.beginPath();
					for (let gx = 0; gx < cols; gx++) {
						const p = project(gx, gy);
						if (gx === 0) ctx.moveTo(p.x, p.y);
						else ctx.lineTo(p.x, p.y);
					}
					ctx.strokeStyle = `rgba(${fg}, 0.22)`;
					ctx.lineWidth = 0.9;
					ctx.stroke();
				}

				// Grid lines along Y
				for (let gx = 0; gx < cols; gx++) {
					ctx.beginPath();
					for (let gy = 0; gy < rows; gy++) {
						const p = project(gx, gy);
						if (gy === 0) ctx.moveTo(p.x, p.y);
						else ctx.lineTo(p.x, p.y);
					}
					ctx.strokeStyle = `rgba(${fg}, 0.22)`;
					ctx.lineWidth = 0.9;
					ctx.stroke();
				}

				// Highlight peak vertices
				for (let gy = 0; gy < rows; gy++) {
					for (let gx = 0; gx < cols; gx++) {
						const p = project(gx, gy);
						if (p.z > 0.65) {
							ctx.fillStyle = `rgba(${fg}, ${Math.min(0.85, p.z * 0.5).toFixed(3)})`;
							ctx.beginPath();
							ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
							ctx.fill();
						}
					}
				}
			}

			if (!reduceMotion) {
				t += 0.018;
				frame = requestAnimationFrame(draw);
			}
		};

		draw();

		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
		};
	});
</script>

<div class="w-full select-none">
	<div class="mb-4 flex items-center justify-between gap-3">
		<p class="section-label">Outside of work</p>
		<div class="flex items-center gap-2">
			<span class="font-mono text-xs tabular-nums text-[var(--fg-muted)]">
				{activeInterest.index} / 0{interests.length}
			</span>
			<div class="flex items-center gap-1">
				<button
					type="button"
					onclick={cyclePrev}
					class="inline-flex size-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] sm:size-8"
					aria-label="Previous interest"
				>
					<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
					</svg>
				</button>
				<button
					type="button"
					onclick={() => cycleNext(1)}
					class="inline-flex size-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] sm:size-8"
					aria-label="Next interest"
				>
					<svg class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
					</svg>
				</button>
			</div>
		</div>
	</div>

	<div class="relative h-[340px] w-full sm:h-[360px]">
		{#each order as interestIdx, stackPos (interestIdx)}
			{@const item = interests[interestIdx]}
			{@const isTop = stackPos === 0}
			{@const offsetY = stackPos * 12}
			{@const scale = 1 - stackPos * 0.045}
			{@const rotate = isTop ? dragX * 0.045 : stackPos === 1 ? 1.5 : -1.5}
			{@const tx = isTop ? dragX : 0}
			{@const ty = isTop ? dragY : offsetY}
			{@const cardOpacity = isTop && isFlinging ? 0 : 1 - stackPos * 0.18}

			{#if isTop}
				<div
					class="absolute inset-x-0 top-0 z-30 cursor-grab overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-sm active:cursor-grabbing"
					style:transform="translate3d({tx}px, {ty}px, 0) scale({scale}) rotate({rotate}deg)"
					style:opacity={cardOpacity}
					style:transition={isDragging
						? 'none'
						: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease'}
					style:touch-action="pan-y"
					onpointerdown={onPointerDown}
					onpointermove={onPointerMove}
					onpointerup={onPointerUp}
					onpointercancel={onPointerCancel}
					role="button"
					tabindex="0"
					aria-label={`${item.title} — drag or press Enter for next interest`}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
							e.preventDefault();
							cycleNext(1);
						} else if (e.key === 'ArrowLeft') {
							e.preventDefault();
							cyclePrev();
						}
					}}
				>
					<div class="relative h-40 w-full border-b border-[var(--border)] bg-[var(--bg-subtle)] sm:h-44">
						<canvas bind:this={canvasRef} class="block h-full w-full"></canvas>
						<div class="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3">
							<span class="rounded border border-[var(--border)] bg-[var(--bg)]/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-secondary)] backdrop-blur-xs">
								{item.label}
							</span>
							<span class="font-mono text-[11px] text-[var(--fg-muted)]">{item.index}</span>
						</div>
					</div>

					<div class="p-5 sm:p-6">
						<div class="flex items-baseline justify-between gap-3">
							<h3 class="text-lg font-semibold tracking-[-0.02em] text-[var(--fg)]">
								{item.title}
							</h3>
							<span class="font-mono text-[11px] text-[var(--fg-muted)]">{item.meta}</span>
						</div>
						<p class="mt-2 text-sm leading-relaxed text-[var(--fg-secondary)]">
							{item.description}
						</p>
					</div>
				</div>
			{:else}
				<div
					aria-hidden="true"
					class="pointer-events-none absolute inset-x-0 top-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-sm {stackPos === 1
						? 'z-20'
						: 'z-10'}"
					style:transform="translate3d({tx}px, {ty}px, 0) scale({scale}) rotate({rotate}deg)"
					style:opacity={cardOpacity}
					style:transition="transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease"
				>
					<div class="relative h-40 w-full border-b border-[var(--border)] bg-[var(--bg-subtle)] sm:h-44"></div>
					<div class="p-5 sm:p-6">
						<div class="flex items-baseline justify-between gap-3">
							<p class="text-lg font-semibold tracking-[-0.02em] text-[var(--fg)]">
								{item.title}
							</p>
							<span class="font-mono text-[11px] text-[var(--fg-muted)]">{item.meta}</span>
						</div>
						<p class="mt-2 text-sm leading-relaxed text-[var(--fg-secondary)]">
							{item.description}
						</p>
					</div>
				</div>
			{/if}
		{/each}
	</div>

	<div class="mt-4 flex items-center justify-between gap-3">
		<div class="flex items-center gap-1.5" role="tablist" aria-label="Select interest">
			{#each interests as interest, idx}
				<button
					type="button"
					role="tab"
					aria-selected={order[0] === idx}
					onclick={() => selectByIndex(idx)}
					class="rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors {order[0] === idx
						? 'border-[var(--fg)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
						: 'border-[var(--border)] bg-transparent text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'}"
				>
					{interest.title}
				</button>
			{/each}
		</div>
		<span class="hidden font-mono text-[11px] text-[var(--fg-muted)] sm:inline">
			Drag or click card
		</span>
	</div>
</div>
