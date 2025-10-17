import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LikePhotoService {
  private likes = new Map<number, { liked: boolean; count: number }>();

  initPhoto(id: number) {
    if (!this.likes.has(id)) {
      this.likes.set(id, { liked: false, count: 0 });
    }
  }

  toggleLike(id: number) {
    // Initialise si absent
    if (!this.likes.has(id)) {
      this.likes.set(id, { liked: false, count: 0 });
    }

    const state = this.likes.get(id)!;
    state.liked = !state.liked;
    state.count = Math.max(0, state.count + (state.liked ? 1 : -1));

    this.likes.set(id, state);
    return { liked: state.liked, likes: state.count };
  }

  deletePhoto(id: number) {
    this.likes.delete(id);
  }

  getState(id: number) {
    return this.likes.get(id) || { liked: false, count: 0 };
  }
}
