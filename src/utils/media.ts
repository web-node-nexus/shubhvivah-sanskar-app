import type { ImageSource } from 'expo-image';
import { API_BASE_URL } from '../config/api';
import { images } from '../data/mockData';
import { User } from '../types';

/** Turn relative storage paths into absolute URLs for Expo Image. */
export function resolveMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('file:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return `${API_BASE_URL}/storage/${trimmed.replace(/^storage\//, '')}`;
}

export function defaultAvatarForGender(gender?: string | null): number {
  const g = (gender || '').toLowerCase();
  if (g === 'female' || g === 'bride' || g === 'woman') return images.neha;
  if (g === 'male' || g === 'groom' || g === 'man') return images.arjun;
  return images.logo;
}

/** Always returns a displayable Image source — never empty. */
export function userAvatarSource(
  user: Pick<User, 'imageUri' | 'image'> & { gender?: string | null },
): ImageSource {
  const remote = resolveMediaUrl(user.imageUri);
  if (remote) return { uri: remote };
  if (user.image != null) return user.image;
  return defaultAvatarForGender(user.gender);
}

export const brandLogo = images.logo;
export const brandLotus = images.lotusTransparentGold;
