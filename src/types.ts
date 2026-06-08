export interface ShowcaseItem {
  id: string;
  type: 'locomotive' | 'passenger' | 'freight' | 'metro';
  name: string;
  code: string;
  speed: string;
  power: string;
  description: string;
  specs: { [key: string]: string };
  imagePrompt: string; // Used for a beautifully gradient-colored illustration fallback or generated look
  color: string; // Tailwind glow border color, e.g., 'blue', 'red', 'gold', 'emerald'
  imageUrl?: string;
}

export interface JourneyStation {
  id: string;
  name: string;
  code: string;
  distanceKm: number;
  timeArrival: string;
  timeDeparture: string;
  info: string;
  state: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  image?: string; // High-compatibility backup for user instructions targeting 'card.image'
  src?: string; // Base64 data string compatibility
  title: string;
  caption: string;
  date: string;
  isUserUploaded?: boolean;
}
