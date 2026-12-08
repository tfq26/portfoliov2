export type IsometricCubesProps = {
	variant?: 'isometric';
	className?: string;
	/** On-screen width of one tile, in CSS pixels. */
	cellSize?: number;
	/** Seam between cubes, as a fraction of a tile. */
	gap?: number;
	/** Top face color. */
	topColor?: string;
	/** Left side face color. */
	leftColor?: string;
	/** Right side face color. */
	rightColor?: string;
	/** Wave height, in tiles. */
	amplitude?: number;
	/** Wave speed, in tiles per second. */
	speed?: number;
	/** Fraction of wave energy kept per second, from 0 to 1. Lower values settle faster. */
	damping?: number;
	/** Drop random ripples when the pointer stops. */
	idleRipples?: boolean;
	/** Seconds the grid stays flat and still before random ripples start. */
	idleDelay?: number;
	/** Color of the light that follows the ripple. */
	glowColor?: string;
	/** Glow strength. Use 0 to turn it off. */
	glow?: number;
};

export type PerspectiveCubesProps = {
	variant: 'perspective';
	className?: string;
	/** Number of cubes per side. */
	gridSize?: number;
	/** Space between cubes, in world units. */
	gap?: number;
	/** Cube color at rest. */
	baseColor?: string;
	/** Color of the wave crests. */
	waveColor?: string;
	/** Scene background and fog color. */
	backgroundColor?: string;
	/** Amount of light the crests emit. */
	glow?: number;
	/** Wave height. */
	amplitude?: number;
	/** Camera tilt from top-down, in radians. */
	tilt?: number;
	/** Start random waves when the pointer stops. */
	idleRipples?: boolean;
};

export type BackgroundCubesGridProps = IsometricCubesProps | PerspectiveCubesProps;

export type IsometricSceneOptions = Required<
	Omit<IsometricCubesProps, 'className' | 'variant'>
>;

export type PerspectiveSceneOptions = Required<
	Omit<PerspectiveCubesProps, 'className' | 'variant'>
>;