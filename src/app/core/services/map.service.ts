import { Injectable } from '@angular/core';
import * as mapboxgl from 'mapbox-gl';
import { environment } from 'src/environments/environment';
import { Coordinates } from '../interfaces/coordinates.interface';

@Injectable({ providedIn: 'root' })
export class MapService {
  private map?: mapboxgl.Map;

  initMap(containerId: string, coords: Coordinates): void {
    (mapboxgl as any).accessToken = environment;

    this.map = new mapboxgl.Map({
      container: containerId,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [coords.longitude, coords.latitude],
      zoom: 12
    });

    this.addMarker(coords);
  }

  addMarker(coords: Coordinates, color: string = '#247bd2'): void {
    new mapboxgl.Marker({ color })
      .setLngLat([coords.longitude, coords.latitude])
      .addTo(this.map!);
  }
}
