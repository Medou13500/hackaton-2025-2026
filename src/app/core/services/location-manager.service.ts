import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocationManagerService {
  private lastLocation: { latitude: number; longitude: number } | null = null;

  constructor() {}

  /**
   * 📍 Récupère la position GPS de l'utilisateur
   */
  async getCurrentPosition(): Promise<{ latitude: number; longitude: number } | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        console.warn('⚠️ Géolocalisation non supportée par ce navigateur.');
        return resolve(null);
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude
          };
          this.lastLocation = coords;
          resolve(coords);
        },
        (err) => {
          console.warn('⚠️ Erreur de géolocalisation :', err.message);
          resolve(this.lastLocation); // retourne la dernière connue si dispo
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }
}
