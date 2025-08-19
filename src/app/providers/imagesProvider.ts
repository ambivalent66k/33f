import { api } from "@shared/api/api";
import { ImageResponse } from "@shared/types";

const MAX_IMAGE_SIZE_BYTES = 7 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg"];

export const uploadImage = (file: File) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return Promise.reject(new Error("Допустимы только изображения JPEG (jpg/jpeg)"));
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return Promise.reject(new Error("Максимальный размер файла — 7MB"));
  }

  const formData = new FormData();
  formData.append("image", file);

  return api
    .post<ImageResponse>("/images", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => res.data);
};

export const getImageUrl = (photoNameOrUrl: string): string => {
  if (photoNameOrUrl.startsWith('http://') || photoNameOrUrl.startsWith('https://')) {
    return photoNameOrUrl;
  }
  
  const imageServerUrl = 'http://localhost:9000/achievements-bucket';
  const encoded = encodeURIComponent(photoNameOrUrl);
  return `${imageServerUrl}/${encoded}`;
};

export const getImageUrlFromResponse = (imageResponse: ImageResponse): string => {
  return imageResponse.url;
};

export const normalizeAchievementImage = (achievement: any): any => {
  if (!achievement) return achievement;
  
  const base = achievement?.achievement ?? achievement ?? {};
  
  if (achievement.photoUrl || base.photoUrl) {
    const photoUrl = achievement.photoUrl || base.photoUrl;
    return {
      ...achievement,
      photoUrl: photoUrl
    };
  }
  
  if (achievement.photoName || base.photoName) {
    const photoName = achievement.photoName || base.photoName;
    const photoUrl = getImageUrl(photoName);
    return {
      ...achievement,
      photoUrl: photoUrl
    };
  }
  
  return achievement;
};

const photoNameToObjectUrl = new Map<string, string>();

export const extractPhotoNameFromUrl = (input: string | undefined | null): string | null => {
  if (!input) return null;
  try {
    const url = /^https?:\/\//i.test(input) ? new URL(input) : new URL(input, typeof window !== 'undefined' ? window.location.origin : '');
    const match = url.pathname.match(/\/(?:images|achievements-bucket)\/([^/?#]+)/);
    return match && match[1] ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
};

export const getImageObjectUrl = async (photoName: string): Promise<string> => {
  const cached = photoNameToObjectUrl.get(photoName);
  if (cached) return cached;
  
  if (photoName.startsWith('http://') || photoName.startsWith('https://')) {
    const res = await fetch(photoName);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    photoNameToObjectUrl.set(photoName, objectUrl);
    return objectUrl;
  }
  
  const imageUrl = getImageUrl(photoName);
  const res = await fetch(imageUrl);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  photoNameToObjectUrl.set(photoName, objectUrl);
  return objectUrl;
};

export const getImageObjectUrlByUrl = async (inputUrl: string): Promise<string | null> => {
  const name = extractPhotoNameFromUrl(inputUrl);
  if (!name) return null;
  return getImageObjectUrl(name);
};
