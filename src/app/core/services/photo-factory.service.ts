import { Injectable } from '@angular/core';
import { CameraPhotoService } from './camera-photo.service';
import { WebcamPhotoService } from './webcam-photo.service';
import { PhotoProvider } from '../interfaces/photo-provider.interface';

@Injectable({
  providedIn: 'root'
})
export class PhotoFactoryService {
  constructor(
    private cameraService: CameraPhotoService,
    private webcamService: WebcamPhotoService
  ) {}

  /**
   * Choisit le bon service selon le contexte.
   */
  getProvider(): PhotoProvider {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    return isMobile ? this.cameraService : this.webcamService;
  }
}
