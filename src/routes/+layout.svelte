<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { theme } from '$lib/theme.svelte';

	let { children } = $props();

	onMount(() => {
		theme.init();

		const revealElements = document.querySelectorAll<HTMLElement>('.reveal');
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						entry.target.classList.add('active');
						observer.unobserve(entry.target);
					}
				}
			},
			{ threshold: 0.08, rootMargin: '0px 0px -4% 0px' }
		);

		revealElements.forEach((element) => observer.observe(element));
		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<meta name="theme-color" content={theme.current === 'dark' ? '#09090b' : '#ffffff'} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Taufeeq Ali — Software Engineer" />
	<meta
		property="og:description"
		content="Portfolio of Taufeeq Ali — scalable systems, cloud infrastructure, and applied AI."
	/>
	<meta name="twitter:card" content="summary" />
</svelte:head>

<a class="skip-link" href="#main-content">Skip to content</a>
<Header />

<main id="main-content" class="relative">
	{@render children()}
</main>

<Footer />

<style>
	main {
		min-height: 100svh;
	}
</style>
