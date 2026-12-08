<script lang="ts">
	import { untrack } from 'svelte';
	import { cn } from '$lib/utils';

	type EncryptedTextProps = {
		text: string;
		className?: string;
		/**
		 * Time in milliseconds between revealing each subsequent real character.
		 * Lower is faster. Defaults to 50ms per character.
		 */
		revealDelayMs?: number;
		/** Optional custom character set to use for the gibberish effect. */
		charset?: string;
		/**
		 * Time in milliseconds between gibberish flips for unrevealed characters.
		 * Lower is more jittery. Defaults to 50ms.
		 */
		flipDelayMs?: number;
		/** CSS class for styling the encrypted/scrambled characters. */
		encryptedClassName?: string;
		/** CSS class for styling the revealed characters. */
		revealedClassName?: string;
	};

	const DEFAULT_CHARSET =
		'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-={}[];:,.<>/?';

	let {
		text,
		className,
		revealDelayMs = 50,
		charset = DEFAULT_CHARSET,
		flipDelayMs = 50,
		encryptedClassName,
		revealedClassName
	}: EncryptedTextProps = $props();

	let element = $state<HTMLSpanElement>();
	let isInView = $state(false);
	let revealCount = $state(0);
	let scrambleChars = $state<string[]>(
		untrack(() => (text ? generateGibberishPreservingSpaces(text, charset).split('') : []))
	);

	function generateRandomCharacter(chars: string): string {
		const index = Math.floor(Math.random() * chars.length);
		return chars.charAt(index);
	}

	function generateGibberishPreservingSpaces(original: string, chars: string): string {
		if (!original) return '';
		let result = '';
		for (let i = 0; i < original.length; i += 1) {
			const char = original[i];
			result += char === ' ' ? ' ' : generateRandomCharacter(chars);
		}
		return result;
	}

	function displayChar(char: string, index: number): string {
		if (index < revealCount) return char;
		if (char === ' ') return ' ';
		return scrambleChars[index] ?? generateRandomCharacter(charset);
	}

	function charClass(index: number): string {
		return cn(index < revealCount ? revealedClassName : encryptedClassName);
	}

	$effect(() => {
		if (!element || !text) return;

		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					isInView = true;
					observer.disconnect();
				}
			}
		});

		observer.observe(element);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (!isInView) return;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			revealCount = text.length;
			return;
		}

		const initial = text ? generateGibberishPreservingSpaces(text, charset) : '';
		let workingChars = initial.split('');
		scrambleChars = [...workingChars];

		const startTime = performance.now();
		let lastFlipTime = startTime;
		let animationFrame: number | null = null;
		let cancelled = false;
		revealCount = 0;

		const update = (now: number) => {
			if (cancelled) return;

			const elapsedMs = now - startTime;
			const totalLength = text.length;
			const currentRevealCount = Math.min(
				totalLength,
				Math.floor(elapsedMs / Math.max(1, revealDelayMs))
			);

			revealCount = currentRevealCount;

			if (currentRevealCount >= totalLength) return;

			const timeSinceLastFlip = now - lastFlipTime;
			if (timeSinceLastFlip >= Math.max(0, flipDelayMs)) {
				for (let index = 0; index < totalLength; index += 1) {
					if (index >= currentRevealCount) {
						workingChars[index] =
							text[index] !== ' ' ? generateRandomCharacter(charset) : ' ';
					}
				}
				lastFlipTime = now;
				scrambleChars = [...workingChars];
			}

			animationFrame = requestAnimationFrame(update);
		};

		animationFrame = requestAnimationFrame(update);

		return () => {
			cancelled = true;
			if (animationFrame !== null) cancelAnimationFrame(animationFrame);
		};
	});
</script>

{#if text}
	<!-- svelte-ignore a11y_unknown_role -->
	<span bind:this={element} class={cn(className)} aria-label={text} role="text">
		{#each text.split('') as char, index (index)}
			<span class={charClass(index)}>{displayChar(char, index)}</span>
		{/each}
	</span>
{/if}