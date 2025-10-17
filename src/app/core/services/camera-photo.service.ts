import { Injectable } from '@angular/core';
import {
  Camera,
  CameraResultType,
  CameraSource,
  CameraDirection,
  CameraPhoto,
} from '@capacitor/camera';
import { PhotoProvider } from '../interfaces/photo-provider.interface';
import { Photo } from '../models/photo.model';
import { PhotoService } from './photo.service';

@Injectable({
  providedIn: 'root',
})
export class CameraPhotoService implements PhotoProvider {
  private photos: Photo[] = [];

  constructor(private photoService: PhotoService) {}

  async addNewPhoto(): Promise<void> {
    // 1️⃣ Capture la photo
    const capturedPhoto = await Camera.getPhoto({
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
      direction: CameraDirection.Rear,
      quality: 90,
    });

    // 2️⃣ Convertir en base64
    const response = await fetch(capturedPhoto.webPath!);
    const blob = await response.blob();
    const base64 = await this.photoService.convertBlobToBase64(blob);

    // 3️⃣ Sauvegarde fichier + métadonnées
    const saved = await this.photoService.saveFile(base64);
    this.photos.unshift(saved);

    // 4️⃣ Sauvegarde dans Preferences
    await this.photoService.persistPhotos(this.photos);
  }

  async loadSaved(): Promise<Photo[]> {
    this.photos = await this.photoService.loadSaved();
    return this.photos;
  }

  getAllPhotos(): Photo[] {
    return this.photos;
  }
}
