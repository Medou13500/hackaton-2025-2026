export interface Photo {
  id: number;
  url: string; // base64 ou chemin du fichier
  webviewPath: string; // utilisé par la map
  date: string;
  location?: { latitude: number; longitude: number } | null;
  likes: number;
  liked: boolean;
}
