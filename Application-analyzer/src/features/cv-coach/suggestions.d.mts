export const tracks: Record<string, { label: string; aliases: string[] }>;
export function searchTracks(query: string): { id: string; label: string }[];
export function compareCv(text: string, id?: string): { matched: string[]; unshown: string[]; next: string };
