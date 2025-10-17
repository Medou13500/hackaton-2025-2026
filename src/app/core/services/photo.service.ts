import { Injectable } from '@angular/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { Photo } from '../models/photo.model';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
  private readonly PHOTO_STORAGE = 'photos';
  private photos: Photo[] = [];
  private nextId = 1;

  async saveFile(photoDataUrl: string): Promise<Photo> {
    const fileName = `${new Date().getTime()}.jpeg`;

    await Filesystem.writeFile({
      path: fileName,
      data: photoDataUrl.split(',')[1],
      directory: Directory.Data,
    });

    return {
      id: this.nextId++,
      webviewPath: `data:image/jpeg;base64,${photoDataUrl.split(',')[1]}`,
      url: `data:image/jpeg;base64,${photoDataUrl.split(',')[1]}`,
      date: new Date().toISOString(),
      location: null,
      likes: 0,
      liked: false,
    };
  }

  
  get allPhotos(): Photo[] {
    return this.photos;
  }


  refreshPhotos() {
    const saved = localStorage.getItem('gallery_photos');
    this.photos = saved ? JSON.parse(saved) : [];
  }
}
