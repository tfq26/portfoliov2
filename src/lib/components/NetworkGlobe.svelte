<script lang="ts">
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import { theme } from '$lib/theme.svelte';

	type Hub = {
		name: string;
		region: string;
		lat: number;
		lon: number;
	};

	const hubs: Hub[] = [
		{ name: 'Dallas', region: 'US-Central · Home', lat: 32.7767, lon: -96.797 },
		{ name: 'San Francisco', region: 'US-West', lat: 37.7749, lon: -122.4194 },
		{ name: 'New York', region: 'US-East', lat: 40.7128, lon: -74.006 },
		{ name: 'London', region: 'EU-West', lat: 51.5074, lon: -0.1278 },
		{ name: 'Frankfurt', region: 'EU-Central', lat: 50.1109, lon: 8.6821 },
		{ name: 'Tokyo', region: 'AP-Northeast', lat: 35.6762, lon: 139.6503 },
		{ name: 'Singapore', region: 'AP-Southeast', lat: 1.3521, lon: 103.8198 },
		{ name: 'São Paulo', region: 'SA-East', lat: -23.5505, lon: -46.6333 }
	];

	let containerRef = $state<HTMLDivElement | null>(null);
	let canvasRef = $state<HTMLCanvasElement | null>(null);
	let activeHubIndex = $state(0);
	let reduceMotion = $state(false);
	let isVisible = $state(true);

	function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
		const phi = (90 - lat) * (Math.PI / 180);
		const theta = (lon + 180) * (Math.PI / 180);
		const x = -(radius * Math.sin(phi) * Math.cos(theta));
		const z = radius * Math.sin(phi) * Math.sin(theta);
		const y = radius * Math.cos(phi);
		return new THREE.Vector3(x, y, z);
	}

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
			38,
			container.clientWidth / Math.max(1, container.clientHeight),
			0.1,
			100
		);
		camera.position.set(0, 0.25, 4.15);

		const renderer = new THREE.WebGLRenderer({
			canvas,
			antialias: true,
			alpha: true,
			powerPreference: 'high-performance'
		});
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		renderer.setSize(container.clientWidth, container.clientHeight, false);

		const globeGroup = new THREE.Group();
		// Tilt slightly toward North America / Dallas
		globeGroup.rotation.y = 0.65;
		globeGroup.rotation.x = 0.28;
		scene.add(globeGroup);

		const radius = 1.32;

		// Inner subtle core sphere for clean occlusion
		const coreGeo = new THREE.SphereGeometry(radius * 0.985, 48, 48);
		const coreMat = new THREE.MeshBasicMaterial({
			color: isDark ? 0x09090b : 0xfafafa,
			transparent: true,
			opacity: 0.92
		});
		const coreMesh = new THREE.Mesh(coreGeo, coreMat);
		globeGroup.add(coreMesh);

		// Outer atmospheric rim ring
		const rimGeo = new THREE.RingGeometry(radius * 1.04, radius * 1.046, 96);
		const rimMat = new THREE.MeshBasicMaterial({
			color: isDark ? 0x27272a : 0xe4e4e7,
			side: THREE.DoubleSide,
			transparent: true,
			opacity: 0.75
		});
		const rimMesh = new THREE.Mesh(rimGeo, rimMat);
		scene.add(rimMesh);

		// Fibonacci dotted sphere (Cloudflare-style crisp dot matrix)
		const dotCount = 1500;
		const dotPositions = new Float32Array(dotCount * 3);
		const goldenAngle = Math.PI * (3 - Math.sqrt(5));

		for (let i = 0; i < dotCount; i++) {
			const y = 1 - (i / (dotCount - 1)) * 2;
			const r = Math.sqrt(1 - y * y);
			const theta = goldenAngle * i;
			const x = Math.cos(theta) * r;
			const z = Math.sin(theta) * r;

			dotPositions[i * 3] = x * radius;
			dotPositions[i * 3 + 1] = y * radius;
			dotPositions[i * 3 + 2] = z * radius;
		}

		const dotsGeo = new THREE.BufferGeometry();
		dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
		const dotsMat = new THREE.PointsMaterial({
			color: isDark ? 0x71717a : 0xa1a1aa,
			size: 0.018,
			transparent: true,
			opacity: isDark ? 0.78 : 0.85,
			sizeAttenuation: true
		});
		const dotsPoints = new THREE.Points(dotsGeo, dotsMat);
		globeGroup.add(dotsPoints);

		// Latitude & Meridian hairline rings
		const ringMat = new THREE.LineBasicMaterial({
			color: isDark ? 0x27272a : 0xe4e4e7,
			transparent: true,
			opacity: 0.55
		});

		const latitudes = [-45, 0, 45];
		const ringSegments = 72;
		const disposables: Array<{ dispose: () => void }> = [coreGeo, coreMat, rimGeo, rimMat, dotsGeo, dotsMat, ringMat];

		for (const lat of latitudes) {
			const latRad = lat * (Math.PI / 180);
			const r = Math.cos(latRad) * radius * 1.002;
			const y = Math.sin(latRad) * radius * 1.002;
			const pts: THREE.Vector3[] = [];
			for (let s = 0; s <= ringSegments; s++) {
				const a = (s / ringSegments) * Math.PI * 2;
				pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
			}
			const geo = new THREE.BufferGeometry().setFromPoints(pts);
			disposables.push(geo);
			globeGroup.add(new THREE.Line(geo, ringMat));
		}

		// Hub markers + great-circle connection arcs from Dallas (index 0)
		const hubVectors = hubs.map((h) => latLonToVector3(h.lat, h.lon, radius * 1.01));
		const markerGeo = new THREE.SphereGeometry(0.028, 16, 16);
		const activeMarkerGeo = new THREE.SphereGeometry(0.042, 16, 16);
		const markerMat = new THREE.MeshBasicMaterial({
			color: isDark ? 0xe4e4e7 : 0x27272a
		});
		const activeMarkerMat = new THREE.MeshBasicMaterial({
			color: isDark ? 0xffffff : 0x09090b
		});
		const arcMat = new THREE.LineBasicMaterial({
			color: isDark ? 0xd4d4d8 : 0x52525b,
			transparent: true,
			opacity: 0.45
		});
		const pulseDotGeo = new THREE.SphereGeometry(0.02, 12, 12);
		const pulseDotMat = new THREE.MeshBasicMaterial({
			color: isDark ? 0xffffff : 0x09090b
		});

		disposables.push(
			markerGeo,
			activeMarkerGeo,
			markerMat,
			activeMarkerMat,
			arcMat,
			pulseDotGeo,
			pulseDotMat
		);

		const curves: THREE.QuadraticBezierCurve3[] = [];
		const pulseMeshes: THREE.Mesh[] = [];

		hubVectors.forEach((vec, idx) => {
			const isHome = idx === 0;
			const marker = new THREE.Mesh(
				isHome ? activeMarkerGeo : markerGeo,
				isHome ? activeMarkerMat : markerMat
			);
			marker.position.copy(vec);
			globeGroup.add(marker);

			if (!isHome) {
				const origin = hubVectors[0];
				const mid = origin.clone().add(vec).multiplyScalar(0.5);
				const dist = origin.distanceTo(vec);
				mid.normalize().multiplyScalar(radius + dist * 0.26);

				const curve = new THREE.QuadraticBezierCurve3(origin, mid, vec);
				curves.push(curve);

				const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(44));
				disposables.push(arcGeo);
				globeGroup.add(new THREE.Line(arcGeo, arcMat));

				const pulse = new THREE.Mesh(pulseDotGeo, pulseDotMat);
				globeGroup.add(pulse);
				pulseMeshes.push(pulse);
			}
		});

		// Pointer drag-to-orbit interaction
		let isDragging = false;
		let prevX = 0;
		let prevY = 0;
		let velX = 0;
		let velY = 0;

		const onPointerDown = (e: PointerEvent) => {
			isDragging = true;
			prevX = e.clientX;
			prevY = e.clientY;
			velX = 0;
			velY = 0;
			canvas.setPointerCapture(e.pointerId);
		};

		const onPointerMove = (e: PointerEvent) => {
			if (!isDragging) return;
			const dx = e.clientX - prevX;
			const dy = e.clientY - prevY;
			prevX = e.clientX;
			prevY = e.clientY;
			velX = dx * 0.0055;
			velY = dy * 0.0045;
			globeGroup.rotation.y += velX;
			globeGroup.rotation.x = Math.max(-0.7, Math.min(0.85, globeGroup.rotation.x + velY));
		};

		const onPointerUp = (e: PointerEvent) => {
			if (!isDragging) return;
			isDragging = false;
			if (canvas.hasPointerCapture(e.pointerId)) {
				canvas.releasePointerCapture(e.pointerId);
			}
		};

		canvas.addEventListener('pointerdown', onPointerDown);
		canvas.addEventListener('pointermove', onPointerMove);
		canvas.addEventListener('pointerup', onPointerUp);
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

		const animate = () => {
			frame = requestAnimationFrame(animate);
			if (!isVisible) return;

			if (!isDragging) {
				if (!reduceMotion) {
					globeGroup.rotation.y += 0.0022 + velX;
					globeGroup.rotation.x = Math.max(
						-0.7,
						Math.min(0.85, globeGroup.rotation.x + velY)
					);
					velX *= 0.92;
					velY *= 0.92;
				}
			}

			// Animate signal packets along great-circle arcs
			if (!reduceMotion) {
				t += 0.006;
				curves.forEach((curve, i) => {
					const progress = (t + i * 0.14) % 1;
					const pt = curve.getPoint(progress);
					pulseMeshes[i]?.position.copy(pt);
				});
			} else {
				curves.forEach((curve, i) => {
					pulseMeshes[i]?.position.copy(curve.getPoint(0.5));
				});
			}

			renderer.render(scene, camera);
		};

		animate();

		return () => {
			cancelAnimationFrame(frame);
			ro.disconnect();
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('pointermove', onPointerMove);
			canvas.removeEventListener('pointerup', onPointerUp);
			canvas.removeEventListener('pointercancel', onPointerUp);
			for (const item of disposables) item.dispose();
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
				Global Edge · Drag to rotate
			</span>
			<span class="font-mono text-[11px] text-[var(--fg-secondary)]">
				{hubs[activeHubIndex].name} · {hubs[activeHubIndex].region}
			</span>
		</div>

		<canvas
			bind:this={canvasRef}
			class="block h-full w-full cursor-grab active:cursor-grabbing"
			style="touch-action: pan-y;"
			aria-label="Interactive 3D network globe"
		></canvas>

		<div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center gap-1.5 px-4 py-3">
			{#each hubs.slice(0, 4) as hub, idx}
				<button
					type="button"
					onclick={() => (activeHubIndex = idx)}
					class="pointer-events-auto rounded border px-2 py-0.5 font-mono text-[10px] transition-colors {activeHubIndex === idx
						? 'border-[var(--fg)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
						: 'border-[var(--border)] bg-[var(--bg)]/85 text-[var(--fg-secondary)] backdrop-blur-xs hover:border-[var(--border-strong)] hover:text-[var(--fg)]'}"
				>
					{hub.name}
				</button>
			{/each}
		</div>
	</div>
</div>
