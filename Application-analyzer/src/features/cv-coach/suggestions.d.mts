export const tracks: Record<string, { label: string; aliases: string[] }>;
export function searchTracks(query: string): { id: string; label: string; group: string }[];
export function compareCv(text: string, id?: string): { matched: string[]; unshown: string[]; next: string };
export function parseRequirements(input: string): string[];
export function compareCvRequirements(text: string, input: string): { matched: string[]; unshown: string[]; next: string };
