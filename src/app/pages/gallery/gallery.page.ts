import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { IonicModule, ToastController, AlertController, Platform } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { LikePhotoService } from '../../core/services/like-photo.service';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Photo } from '../../core/models/photo.model';
import { LocationManagerService } from '../../core/services/location-manager.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.page.html',
  styleUrls: ['./gallery.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, DatePipe],
})
export class GalleryPage {
  // --------------------------------------------------
  //  États de la galerie
  // --------------------------------------------------
  photos: Photo[] = [];
  showCamera = false;
  previewPhoto: string | null = null;
  showPreview = false;
  currentLocation: string | null = null;
  showMap = false;
  isMobile = false;
  private stream: MediaStream | null = null;
  private nextId = 1;

  // --------------------------------------------------
  //  Services injectés
  // --------------------------------------------------
  private toastCtrl = inject(ToastController);
  private alertCtrl = inject(AlertController);
  private likeService = inject(LikePhotoService);
  private platform = inject(Platform);
  private router = inject(Router); // ✅ ajoute ça
  private locationManager = inject(LocationManagerService);

  // --------------------------------------------------
  // 📸 Références DOM
  // --------------------------------------------------
  @ViewChild('video') videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;
  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  // --------------------------------------------------
  // 🔁 Initialisation
  // --------------------------------------------------
  ngOnInit() {
    this.isMobile = this.platform.is('capacitor');
    const saved = localStorage.getItem('gallery_photos');
    if (saved) this.photos = JSON.parse(saved);
  }

  // --------------------------------------------------
  //  Localisation & carte
  // --------------------------------------------------
async getLocation() {
  this.router.navigateByUrl('/map');
}

  // --------------------------------------------------
  // 📸 Gestion des photos / Caméra
  // --------------------------------------------------
  openFileSelector() {
    const input = this.fileInputRef.nativeElement;
    input.value = '';
    input.click();
  }

  async selectPhoto(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.previewPhoto = reader.result as string;
        this.showPreview = true;
      };
      reader.readAsDataURL(file);
    }
  }

  async openCamera() {
    try {
      this.showCamera = true;
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      const video = this.videoRef.nativeElement;
      video.srcObject = this.stream;
      await video.play();
    } catch {
      this.showToast('Erreur : impossible d’activer la caméra 📵', 'danger');
      this.showCamera = false;
    }
  }

  async capturePhoto() {
    const video = this.videoRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const capturedImage = canvas.toDataURL('image/png');
    this.stopCamera();

    const alert = await this.alertCtrl.create({
      header: 'Photo capturée ',
      message: 'Souhaitez-vous afficher la photo avant de l’ajouter à la galerie ?',
      buttons: [
        {
          text: ' Oui, afficher',
          handler: () => {
            this.previewPhoto = capturedImage;
            this.showPreview = true;
          },
        },
        {
          text: '💾 Non, ajouter directement',
          handler: async () => {
            if (this.isMobile) await this.savePhotoLocally(capturedImage);
            else this.autoDownloadPhoto(capturedImage, new Date().toISOString());
            this.showToast(
              this.isMobile ? '📱 Photo enregistrée dans Documents' : '💾 Photo téléchargée',
              'success'
            );
          },
        },
        { text: 'Annuler', role: 'cancel', handler: () => this.stopCamera() },
      ],
    });

    await alert.present();
  }

  // --------------------------------------------------
  // Sauvegarde & gestion galerie
  // --------------------------------------------------
private async addPhotoToGallery(base64Image: string) {
  const coords = await this.locationManager.getCurrentPosition(); 
  const newPhoto: Photo = {
    id: this.nextId++,
    url: base64Image,
    webviewPath: base64Image,
    date: new Date().toISOString(),
    location: coords,
    likes: 0,
    liked: false,
  };
if (coords) {
  console.log(`Position enregistrée : ${coords.latitude}, ${coords.longitude}`);
} else {
  console.warn('⚠️ Aucune position détectée, la photo ne sera pas visible sur la carte');
}

  this.photos.unshift(newPhoto);
  this.likeService.initPhoto(newPhoto.id);
  this.savePhotos();

  if (this.isMobile) await this.savePhotoLocally(base64Image);
  else this.autoDownloadPhoto(base64Image, newPhoto.date);
  this.showToast('Photo ajoutée à la galerie', 'success');
}

  manualDownloadPhoto(photo: Photo) {
    const a = document.createElement('a');
    a.href = photo.url;
    a.download = `SmartGallery_${photo.date}.png`;
    a.click();
  }

  private async savePhotoLocally(base64Data: string) {
    try {
      const fileName = `SmartGallery_${Date.now()}.png`;
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data.split(',')[1],
        directory: Directory.Documents,
      });
    } catch (err) {
      console.error('Erreur de sauvegarde locale :', err);
    }
  }

  private autoDownloadPhoto(base64Data: string, date: string) {
    const a = document.createElement('a');
    a.href = base64Data;
    a.download = `SmartGallery_${date}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async confirmPhoto() {
    if (this.previewPhoto) {
      await this.addPhotoToGallery(this.previewPhoto);
      this.previewPhoto = null;
      this.showPreview = false;
    }
  }

  cancelPreview() {
    this.previewPhoto = null;
    this.showPreview = false;
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.showCamera = false;
  }

  onLike(photo: Photo) {
    const result = this.likeService.toggleLike(photo.id);
    photo.liked = result.liked;
    photo.likes = result.likes;
    this.savePhotos();
  }

  async deletePhoto(photoId: number) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer la photo 🗑️',
      message: 'Es-tu sûr de vouloir supprimer cette photo ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          handler: async () => {
            this.photos = this.photos.filter((p) => p.id !== photoId);
            this.likeService.deletePhoto(photoId);
            this.savePhotos();
            this.showToast('🗑️ Photo supprimée', 'danger');
          },
        },
      ],
    });

    await alert.present();
  }

  private savePhotos() {
    localStorage.setItem('gallery_photos', JSON.stringify(this.photos));
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({ message, duration: 2000, color });
    await toast.present();
  }
}
