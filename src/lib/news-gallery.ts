export const MAX_NEWS_PHOTOS = 10;

export function validateNewsPhotos(photos: readonly string[]) {
  if (photos.length > MAX_NEWS_PHOTOS) {
    throw new Error("Cada notícia pode ter até 10 fotos na galeria.");
  }
}