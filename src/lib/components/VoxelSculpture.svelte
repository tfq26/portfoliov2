<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import { theme } from '$lib/theme.svelte';

	type Formation = 'stack' | 'wave' | 'terrain';

	const formations: Array<{ id: Formation; label: string; caption: string }> = [
		{ id: 'stack', label: '01 · Craft', caption: 'Stepped architectural stack' },
		{ id: 'wave', label: '02 · Rhythm', caption: 'Kinetic ripple matrix' },
		{ id: 'terrain', label: '03 · Systems', caption: 'Procedural voxel relief' }
	];

	let activeFormation = $state<Formation>('stack');
	let containerRef = $state<HTMLDivElement | null>(null);
	let canvasRef = $state<HTMLCanvasElement | null>(null);
	let reduceMotion = $state(false);
	let isVisible = $state(true);
	let pulseTrigger = $state(0);

	onMount(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduceMotion = media.matches;
		const onMedia = (e: MediaQueryListEvent) => (reduceMotion = e.matches);
		media.addEventListener('change', onMedia);

		let observer: IntersectionObserver | undefined;
		if (containerRef) {
			observer = new IntersectionObserver(
				([entry]) => {
					isVisible = entry.isIntersecting;
				},
				{ rootMargin: '120px' }
			);
			observer.observe(containerRef);
		}

		return () => {
			media.removeEventListener('change', onMedia);
			observer?.disconnect();
		};
	});

	$effect(() => {
		const container = containerRef;
		const canvas = canvasRef;
		if (!container || !canvas) return;

		const isDark = theme.current === 'dark';

		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(
			34,
			container.clientWidth / Math.max(1, container.clientHeight),
			0.1,
			100
		);
		camera.position.set(4.6, 4.1, 4.6);
		camera.lookAt(0, 0, 0);

		const renderer = new THREE.WebGLRenderer({
			canvas,
			antialias: true,
			alpha: true,
			powerPreference: 'high-performance'
		});
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		renderer.setSize(container.clientWidth, container.clientHeight, false);

		// Crisp directional lighting matching the hero's 3-tone isometric shading
		const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 0.55 : 0.78);
		scene.add(ambientLight);

		const topLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.15 : 0.9);
		topLight.position.set(4, 9, 3);
		scene.add(topLight);

		const sideLight = new THREE.DirectionalLight(0xffffff, isDark ? 0.4 : 0.35);
		sideLight.position.set(-6, 2, -4);
		scene.add(sideLight);

		const clusterGroup = new THREE.Group();
		scene.add(clusterGroup);

		// 5x5 grid of 3D architectural blocks
		const grid = 5;
		const spacing = 0.52;
		const boxSize = 0.44;
		const half = (grid - 1) / 2;

		const boxGeo = new THREE.BoxGeometry(boxSize, boxSize * 1.4, boxSize);
		const edgeGeo = new THREE.EdgesGeometry(boxGeo);

		const baseMat = new THREE.MeshStandardMaterial({
			color: isDark ? 0x18181b : 0xf4f4f5,
			roughness: 0.72,
			metalness: 0.08
		});
		const highlightMat = new THREE.MeshStandardMaterial({
			color: isDark ? 0x3f3f46 : 0xe4e4e7,
			roughness: 0.6,
			metalness: 0.1
		});
		const edgeMat = new THREE.LineBasicMaterial({
			color: isDark ? 0x3f3f46 : 0xd4d4d8,
			transparent: true,
			opacity: isDark ? 0.85 : 0.95
		});

		type Block = {
			mesh: THREE.Mesh;
			gx: number;
			gz: number;
			dist: number;
			currentY: number;
			currentScaleY: number;
			impulse: number;
		};

		const blocks: Block[] = [];

		for (let x = 0; x < grid; x++) {
			for (let z = 0; z < grid; z++) {
				const gx = x - half;
				const gz = z - half;
				const dist = Math.sqrt(gx * gx + gz * gz);

				const isCenter = Math.abs(gx) <= 1 && Math.abs(gz) <= 1;
				const mesh = new THREE.Mesh(boxGeo, isCenter ? highlightMat : baseMat);
				mesh.position.set(gx * spacing, 0, gz * spacing);

				const edges = new THREE.LineSegments(edgeGeo, edgeMat);
				mesh.add(edges);

				clusterGroup.add(mesh);
				blocks.push({
					mesh,
					gx,
					gz,
					dist,
					currentY: 0,
					currentScaleY: 1,
					impulse: 0
				});
			}
		}

		// Raycaster for hover ripple on individual 3D blocks
		const raycaster = new THREE.Raycaster();
		const pointerNdc = new THREE.Vector2(99, 99);
		let isPointerOver = false;
		let isDragging = false;
		let prevX = 0;
		let prevY = 0;
		let rotVelY = 0;
		let rotVelX = 0;

		const updatePointerNdc = (e: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
			pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
		};

		const onPointerDown = (e: PointerEvent) => {
			isDragging = true;
			prevX = e.clientX;
			prevY = e.clientY;
			rotVelY = 0;
			rotVelX = 0;
			canvas.setPointerCapture(e.pointerId);
		};

		const onPointerMove = (e: PointerEvent) => {
			isPointerOver = true;
			updatePointerNdc(e);

			if (isDragging) {
				const dx = e.clientX - prevX;
				const dy = e.clientY - prevY;
				prevX = e.clientX;
				prevY = e.clientY;
				rotVelY = dx * 0.006;
				rotVelX = dy * 0.004;
				clusterGroup.rotation.y += rotVelY;
				clusterGroup.rotation.x = Math.max(-0.45, Math.min(0.45, clusterGroup.rotation.x + rotVelX));
			}
		};

		const onPointerUp = (e: PointerEvent) => {
			if (!isDragging) return;
			isDragging = false;
			if (canvas.hasPointerCapture(e.pointerId)) {
				canvas.releasePointerCapture(e.pointerId);
			}
			// Tap/click triggers a kinetic shockwave from center or hovered block
			if (Math.abs(rotVelY) < 0.01 && Math.abs(rotVelX) < 0.01) {
				pulseTrigger += 1;
				for (const b of blocks) {
					b.impulse = Math.max(0, 1.15 - b.dist * 0.35);
				}
			}
		};

		const onPointerLeave = () => {
			isPointerOver = false;
			pointerNdc.set(99, 99);
		};

		canvas.addEventListener('pointerdown', onPointerDown);
		canvas.addEventListener('pointermove', onPointerMove);
		canvas.addEventListener('pointerup', onPointerUp);
		canvas.addEventListener('pointerleave', onPointerLeave);
		canvas.addEventListener('pointercancel', onPointerUp);

		const handleResize = () => {
			if (!container) return;
			const w = container.clientWidth;
			const h = Math.max(1, container.clientHeight);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			renderer.setSize(w, h, false);
		};

		const ro = new ResizeObserver(handleResize);
		ro.observe(container);

		let frame = 0;
		let t = 0;
		let lastPulse = pulseTrigger;

		const animate = () => {
			frame = requestAnimationFrame(animate);
			if (!isVisible) return;

			if (pulseTrigger !== lastPulse) {
				lastPulse = pulseTrigger;
				for (const b of blocks) {
					b.impulse = Math.max(b.impulse, Math.max(0, 1.1 - b.dist * 0.3));
				}
			}

			if (!isDragging && !reduceMotion) {
				clusterGroup.rotation.y += 0.0028 + rotVelY;
				clusterGroup.rotation.x = Math.max(-0.45, Math.min(0.45, clusterGroup.rotation.x + rotVelX));
				rotVelY *= 0.92;
				rotVelX *= 0.92;
			}

			// Hover raycast
			let hoveredBlock: Block | null = null;
			if (isPointerOver && !isDragging) {
				raycaster.setFromCamera(pointerNdc, camera);
				const hits = raycaster.intersectObjects(
					blocks.map((b) => b.mesh),
					false
				);
				if (hits.length > 0) {
					hoveredBlock = blocks.find((b) => b.mesh === hits[0].object) ?? null;
				}
			}

			const mode = activeFormation;

			for (const b of blocks) {
				let targetY = 0;
				let targetScaleY = 1;

				if (mode === 'stack') {
					// Stepped architectural pyramid / monolith
					const tier = Math.max(0.45, 1.75 - b.dist * 0.42);
					const breath = reduceMotion ? 0 : Math.sin(t * 1.4 - b.dist * 0.8) * 0.1;
					targetScaleY = tier + breath;
					targetY = (targetScaleY - 1) * 0.2;
				} else if (mode === 'wave') {
					// Smooth radial ripple
					const wave = reduceMotion ? 0 : Math.sin(b.dist * 1.8 - t * 2.4) * 0.36;
					targetY = wave;
					targetScaleY = 0.85 + (wave + 0.36) * 0.55;
				} else {
					// Procedural voxel relief
					const relief =
						Math.sin(b.gx * 0.95 + (reduceMotion ? 0 : t * 1.2)) *
						Math.cos(b.gz * 0.95 - (reduceMotion ? 0 : t * 0.9));
					targetScaleY = 1.0 + relief * 0.65;
					targetY = relief * 0.25;
				}

				if (hoveredBlock) {
					const d = Math.hypot(b.gx - hoveredBlock.gx, b.gz - hoveredBlock.gz);
					if (d < 1.6) {
						const boost = (1 - d / 1.6) * 0.55;
						targetY += boost;
						targetScaleY += boost * 0.45;
					}
				}

				if (b.impulse > 0.001) {
					targetY += b.impulse * 0.6;
					targetScaleY += b.impulse * 0.4;
					b.impulse *= 0.9;
				}

				b.currentY += (targetY - b.currentY) * 0.12;
				b.currentScaleY += (targetScaleY - b.currentScaleY) * 0.12;

				b.mesh.position.y = b.currentY;
				b.mesh.scale.y = Math.max(0.25, b.currentScaleY);
			}

			if (!reduceMotion) t += 0.016;
			renderer.render(scene, camera);
		};

		animate();

		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('pointermove', onPointerMove);
			canvas.removeEventListener('pointerup', onPointerUp);
			canvas.removeEventListener('pointerleave', onPointerLeave);
			canvas.removeEventListener('pointercancel', onPointerUp);
			boxGeo.dispose();
			edgeGeo.dispose();
			baseMat.dispose();
			highlightMat.dispose();
			edgeMat.dispose();
			renderer.dispose();
		};
	});
</script>

<div class="flex flex-col">
	<div
		bind:this={containerRef}
		class="relative h-[300px] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] sm:h-[360px]"
	>
		<div class="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-3">
			<span class="font-mono text-[11px] uppercase tracking-wider text-[var(--fg-muted)]">
				Voxel Matrix · Drag or click
			</span>
			<span class="font-mono text-[11px] text-[var(--fg-secondary)]">
				{formations.find((f) => f.id === activeFormation)?.caption}
			</span>
		</div>

		<canvas
			bind:this={canvasRef}
			class="block h-full w-full cursor-grab active:cursor-grabbing"
			style="touch-action: pan-y;"
			aria-label="Interactive 3D voxel block sculpture"
		></canvas>

		<div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center gap-1.5 px-4 py-3">
			{#each formations as form}
				<button
					type="button"
					onclick={() => {
						activeFormation = form.id;
						pulseTrigger += 1;
					}}
					class="pointer-events-auto rounded border px-2.5 py-1 font-mono text-[10px] transition-colors {activeFormation === form.id
						? 'border-[var(--fg)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
						: 'border-[var(--border)] bg-[var(--bg)]/85 text-[var(--fg-secondary)] backdrop-blur-xs hover:border-[var(--border-strong)] hover:text-[var(--fg)]'}"
				>
					{form.label}
				</button>
			{/each}
		</div>
	</div>
</div>
