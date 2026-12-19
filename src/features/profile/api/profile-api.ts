import {
  accountThemeSchema,
  campusProfileSchema,
  deleteAccountResultSchema,
} from '@/features/profile/schemas/profile.schema';
import type {
  CampusProfile,
  DeleteAccountPayload,
  DeleteAccountResult,
  EducationInput,
  ExperienceInput,
  ProfileUpdate,
} from '@/features/profile/types/profile.types';
import { apiRequest, type ApiRequestOptions } from '@/lib/api/api-client';
import { uploadMultipart } from '@/lib/api/multipart-upload';

async function profileRequest(path: string, options?: ApiRequestOptions): Promise<CampusProfile> {
  return campusProfileSchema.parse(await apiRequest<unknown>(path, options));
}

function itemPath(section: 'education' | 'experience' | 'skills', itemId: string): string {
  return `/profile/${section}/${encodeURIComponent(itemId)}`;
}

export const profileApi = {
  getMine(): Promise<CampusProfile> {
    return profileRequest('/profile');
  },

  async deleteAccount(body: DeleteAccountPayload): Promise<DeleteAccountResult> {
    return deleteAccountResultSchema.parse(await apiRequest<unknown>('/users/me', { method: 'DELETE', body }));
  },

  updateMine(body: ProfileUpdate): Promise<CampusProfile> {
    return profileRequest('/profile', { method: 'PATCH', body });
  },

  addEducation(body: EducationInput): Promise<CampusProfile> {
    return profileRequest('/profile/education', { method: 'POST', body });
  },

  updateEducation(itemId: string, body: EducationInput): Promise<CampusProfile> {
    return profileRequest(itemPath('education', itemId), { method: 'PATCH', body });
  },

  removeEducation(itemId: string): Promise<CampusProfile> {
    return profileRequest(itemPath('education', itemId), { method: 'DELETE' });
  },

  addExperience(body: ExperienceInput): Promise<CampusProfile> {
    return profileRequest('/profile/experience', { method: 'POST', body });
  },

  updateExperience(itemId: string, body: ExperienceInput): Promise<CampusProfile> {
    return profileRequest(itemPath('experience', itemId), { method: 'PATCH', body });
  },

  removeExperience(itemId: string): Promise<CampusProfile> {
    return profileRequest(itemPath('experience', itemId), { method: 'DELETE' });
  },

  addSkill(name: string): Promise<CampusProfile> {
    return profileRequest('/profile/skills', { method: 'POST', body: { name } });
  },

  removeSkill(itemId: string): Promise<CampusProfile> {
    return profileRequest(itemPath('skills', itemId), { method: 'DELETE' });
  },

  async uploadPhoto(uri: string, mimeType?: string | null): Promise<CampusProfile> {
    const data = await uploadMultipart({
      path: '/profile/photo',
      fileUri: uri,
      fileName: uri.split('/').pop() || 'profile-photo.jpg',
      mimeType: mimeType || 'image/jpeg',
    });
    return campusProfileSchema.parse(data);
  },

  async updateTheme(theme: string): Promise<string> {
    const data = await apiRequest<unknown>('/users/theme', { method: 'PATCH', body: { theme } });
    return accountThemeSchema.parse(data).theme;
  },
};
