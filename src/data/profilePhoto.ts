import { useSyncExternalStore } from 'react';
import { photoFor } from '../components/core';

/**
 * The signed-in instructor's profile photo. Chosen in Settings › Profile (camera button), kept in
 * localStorage as a small data URL, and shown wherever the account avatar appears (Topbar, Sidebar, Settings).
 */
const KEY = 'lms-profile-photo:v1';

/** `?reset=profile` (e.g. .../Lms-course/?reset=profile) clears the saved photo, profile details and payout, back to the sample account. */
try {
  const url = new URL(window.location.href);
  if (url.searchParams.get('reset') === 'profile') {
    ['lms-profile-photo:v1', 'lms-profile:v1', 'lms-payout:v1'].forEach((k) => localStorage.removeItem(k));
    url.searchParams.delete('reset');
    window.history.replaceState(null, '', url.toString());
  }
} catch { /* no storage: nothing to clear */ }

const DETAILS_KEY = 'lms-profile:v1';
export interface Profile { name: string; email: string; headline: string; bio: string; language: string }
const DEFAULT_PROFILE: Profile = {
  name: 'Sanaz Kiani',
  email: 'sanaz@academy.io',
  headline: 'Product designer and design systems teacher',
  bio: 'I teach UI design, prototyping and design systems to beginners and working designers.',
  language: 'English',
};
function readProfile(): Profile {
  try { return { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(DETAILS_KEY) ?? '{}') }; } catch { return DEFAULT_PROFILE; }
}
let profile = readProfile();
const listeners = new Set<() => void>();
const read = () => { try { return localStorage.getItem(KEY) ?? undefined; } catch { return undefined; } };
let current = read();

function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }

/** Photo of the signed-in person: their chosen photo, else the default one. */
export function useOwnPhoto(): string | undefined {
  const own = useSyncExternalStore(subscribe, () => current);
  return own ?? photoFor('Sanaz Kiani');
}

/** Shrinks the picked image to 256px (square crop) so it fits in localStorage, then saves and shows it everywhere. */
export function setOwnPhoto(file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      canvas.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      current = canvas.toDataURL('image/jpeg', 0.85);
      try { localStorage.setItem(KEY, current); } catch { /* storage full: still shown this session */ }
      listeners.forEach((l) => l());
      resolve();
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read the image')); };
    img.src = url;
  });
}

/** The saved profile details (Settings › Profile). Name shows in Topbar menu, Sidebar and the Dashboard greeting. */
export function useProfile(): Profile {
  return useSyncExternalStore(subscribe, () => profile);
}

export function saveProfile(next: Profile): void {
  profile = { ...next, name: next.name.trim(), email: next.email.trim(), headline: next.headline.trim(), bio: next.bio.trim() };
  try { localStorage.setItem(DETAILS_KEY, JSON.stringify(profile)); } catch { /* still shown this session */ }
  listeners.forEach((l) => l());
}

/** Payout method (Settings › Payouts), saved the same way as the profile. */
const PAYOUT_KEY = 'lms-payout:v1';
export interface Payout { method: string; account: string; schedule: string }
const DEFAULT_PAYOUT: Payout = { method: 'bank', account: 'DE89 3704 0044 0532 0130 00', schedule: 'biweekly' };
function readPayout(): Payout {
  try { return { ...DEFAULT_PAYOUT, ...JSON.parse(localStorage.getItem(PAYOUT_KEY) ?? '{}') }; } catch { return DEFAULT_PAYOUT; }
}
let payout = readPayout();

export function usePayout(): Payout {
  return useSyncExternalStore(subscribe, () => payout);
}

export function savePayout(next: Payout): void {
  payout = { ...next, account: next.account.trim() };
  try { localStorage.setItem(PAYOUT_KEY, JSON.stringify(payout)); } catch { /* still shown this session */ }
  listeners.forEach((l) => l());
}
