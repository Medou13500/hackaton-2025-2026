import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, LoadingController, AlertController } from '@ionic/angular';
import * as mapboxgl from 'mapbox-gl';
import { PhotoService } from 'src/app/core/services/photo.service';
import { Photo } from 'src/app/core/models/photo.model';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
})
export class MapPage implements AfterViewInit, OnDestroy {
  private map!: mapboxgl.Map;
  private userMarker?: mapboxgl.Marker;
  private markers: mapboxgl.Marker[] = [];
  private currentPosition: [number, number] = [5.44286, 43.512817]; // Aix-en-Provence

  constructor(
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private photoService: PhotoService
  ) {}

  // ====================================================
  // 🗺️ Initialisation de la carte
  // ====================================================
  async ngAfterViewInit() {
    const loading = await this.loadingCtrl.create({
      message: 'Chargement de la carte...',
      spinner: 'crescent',
    });
    await loading.present();

    (mapboxgl as any).accessToken =
      'pk.eyJ1IjoiMTM1MDAiLCJhIjoiY21ndXY1bmlyMGdjdjJtcWs5dno5dDByMiJ9.n3n7487tAiuL6MiDGe7NeQ';

    this.map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/dark-v11',
      center: this.currentPosition,
      zoom: 13,
    });

    this.map.addControl(new mapboxgl.NavigationControl());

    this.map.on('load', async () => {
      try {
        // Recharge les photos avant d'afficher
        this.photoService.refreshPhotos?.();
        console.log('📸 Photos chargées :', this.photoService.allPhotos);

        await this.locateUser();
        this.addPhotoMarkers();
      } catch (err) {
        console.error('Erreur carte :', err);
        this.showAddressMarker(true);
      } finally {
        loading.dismiss();
      }
    });
  }

  // ====================================================
  // 📍 Localisation
  // ====================================================
  private async locateUser(centerMap = true) {
    if (!navigator.geolocation) {
      this.showAddressMarker(centerMap);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.currentPosition = [pos.coords.longitude, pos.coords.latitude];
        this.addMainMarker(centerMap, true);
      },
      () => this.showAddressMarker(centerMap),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  private showAddressMarker(centerMap: boolean) {
    this.currentPosition = [5.44286, 43.512817];
    this.addMainMarker(centerMap, false);
    this.showAlert('📍 Simulation activée : 2 Rue de la Florane, Aix-en-Provence.');
  }

  // ====================================================
  // 🔴 Marqueur principal
  // ====================================================
  private addMainMarker(centerMap: boolean, isReal: boolean) {
    if (this.userMarker) this.userMarker.remove();

    this.userMarker = new mapboxgl.Marker({ color: '#FF0000' })
      .setLngLat(this.currentPosition)
      .setPopup(
        new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<b>${isReal ? '📍 Vous êtes ici' : '📍 Simulation : Aix-en-Provence'}</b><br>
           <small>${isReal ? '' : '2 Rue de la Florane'}</small>`
        )
      )
      .addTo(this.map);

    if (centerMap) {
      this.map.flyTo({
        center: this.currentPosition,
        zoom: 15,
        speed: 1.2,
        curve: 1.4,
        essential: true,
      });
    }
  }

  // ====================================================
  // 🖼️ Ajout des photos sur la carte
  // ====================================================
  private addPhotoMarkers() {
    if (!this.map) return;

    this.markers.forEach((m) => m.remove());
    this.markers = [];

    const photos = this.photoService.allPhotos || [];
    console.log('📍 Photos détectées sur la carte :', photos.length);

    const grouped = photos.reduce((acc: Record<string, Photo[]>, photo: Photo) => {
      if (!photo.location) return acc;
      const key = `${photo.location.latitude.toFixed(5)},${photo.location.longitude.toFixed(5)}`;
      (acc[key] ||= []).push(photo);
      return acc;
    }, {});

    Object.entries(grouped).forEach(([coords, photos]) => {
      const [lat, lng] = coords.split(',').map(Number);

      const marker = new mapboxgl.Marker({ color: '#810ADC' })
        .setLngLat([lng, lat])
        .addTo(this.map);

      // ✅ Popup HTML
      let popupHTML = `
        <div style="
          display:flex;
          flex-wrap:wrap;
          justify-content:center;
          gap:8px;
          background:rgba(25,25,25,0.95);
          padding:10px;
          border-radius:12px;
          max-width:320px;
        ">
      `;

      photos.forEach((photo) => {
        popupHTML += `
          <div style="position:relative;">
            <img src="${photo.url}" 
                 style="width:100px;height:100px;object-fit:cover;border-radius:8px;cursor:pointer;"
                 onclick="window.open('${photo.url}', '_blank')" />
            <div style="position:absolute;bottom:4px;left:6px;color:white;font-size:12px;text-shadow:0 0 3px black;">
              ❤️ ${photo.likes ?? 0}
            </div>
          </div>
        `;
      });

      popupHTML += `
        <div style="width:100%;text-align:center;color:#fff;font-size:13px;margin-top:4px;">
          📸 ${photos.length > 1 ? `${photos.length} photos` : '1 photo'}<br>
          <small>${lat.toFixed(4)}, ${lng.toFixed(4)}</small>
        </div>
      </div>`;

      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(popupHTML);
      marker.setPopup(popup);
      this.markers.push(marker);
    });
  }

  // ====================================================
  // ℹ Alert
  // ====================================================
  private async showAlert(message: string) {
    const alert = await this.alertCtrl.create({
      header: 'Informations',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }

  ngOnDestroy() {
    if (this.map) this.map.remove();
  }
}
