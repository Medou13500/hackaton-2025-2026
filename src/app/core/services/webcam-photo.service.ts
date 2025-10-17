import { Injectable } from '@angular/core';
import { Photo } from '../models/photo.model';
import { PhotoProvider } from '../interfaces/photo-provider.interface';

@Injectable({
  providedIn: 'root'
})
export class WebcamPhotoService implements PhotoProvider {
  private photos: Photo[] = [];

  async addNewPhoto(): Promise<void> {
    await this.capturePhoto(false);
  }

  async addSelfie(): Promise<void> {
    await this.capturePhoto(true);
  }

  private async capturePhoto(isSelfie: boolean): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: isSelfie ? 'user' : 'environment' },
      });

      const video = document.createElement('video');
      video.srcObject = stream;

      // ⚠️ Attend la lecture réelle avant capture
      await video.play();
      await new Promise((resolve) => setTimeout(resolve, 700));

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not found');

  
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

   
      const dataUrl = canvas.toDataURL('image/jpeg');

    
      stream.getTracks().forEach((t) => t.stop());

    
      const photo: Photo = {
        id: Date.now(),
        webviewPath: dataUrl,
        filePath: '',
        date: new Date().toISOString(),
      };

      this.photos.unshift(photo);
    } catch (error) {
      console.error('Erreur de capture webcam:', error);
      alert("Impossible d'accéder à la webcam.");
    }
  }

  async loadSaved(): Promise<Photo[]> {
    return this.photos;
  }

  getAllPhotos(): Photo[] {
    return this.photos;
  }
}
