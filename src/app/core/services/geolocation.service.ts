import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import { Coordinates } from '../interfaces/coordinates.interface';


@Injectable({ providedIn: 'root' })
export class GeolocationService {
  async getCurrentPosition(): Promise<Coordinates | null> {
    try {
      const position = await Geolocation.getCurrentPosition();
      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
    } catch (error) {
      console.error('Erreur localisation', error);
      return null;
    }
  }
}
