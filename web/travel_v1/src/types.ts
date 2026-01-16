export type Stop = {
  id: string;
  name: string;
  coords: [number, number];
  date: string;
  note?: string;
  photos: string[];
};

export type ThemeMode = "dark" | "light";
