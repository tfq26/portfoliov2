export type ExpandableCard = {
	description: string;
	title: string;
	src: string;
	ctaText?: string;
	ctaLink?: string;
	badge?: string;
	tags?: string[];
	/** HTML content rendered inside the expanded card. */
	content: string;
};
