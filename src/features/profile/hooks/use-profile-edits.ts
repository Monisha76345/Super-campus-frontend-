import { useCallback } from 'react';

import { profileApi } from '@/features/profile/api/profile-api';
import type {
  CampusProfile,
  EducationInput,
  ExperienceInput,
  ProfileUpdate,
} from '@/features/profile/types/profile.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

type ProfileMutation<TArgs extends unknown[]> = Mutation<TArgs, CampusProfile>;

type UseProfileEditsReturn = {
  updateDetails: ProfileMutation<[ProfileUpdate]>;
  /** Adds an entry when `itemId` is `null`, otherwise updates it. */
  saveEducation: ProfileMutation<[string | null, EducationInput]>;
  removeEducation: ProfileMutation<[string]>;
  saveExperience: ProfileMutation<[string | null, ExperienceInput]>;
  removeExperience: ProfileMutation<[string]>;
  addSkill: ProfileMutation<[string]>;
  removeSkill: ProfileMutation<[string]>;
  uploadPhoto: ProfileMutation<[string, (string | null)?]>;
};

/** Profile mutations; each resolves to the updated profile. */
export function useProfileEdits(): UseProfileEditsReturn {
  const saveEducation = useCallback(
    (itemId: string | null, body: EducationInput) =>
      itemId ? profileApi.updateEducation(itemId, body) : profileApi.addEducation(body),
    [],
  );
  const saveExperience = useCallback(
    (itemId: string | null, body: ExperienceInput) =>
      itemId ? profileApi.updateExperience(itemId, body) : profileApi.addExperience(body),
    [],
  );

  return {
    updateDetails: useMutation(profileApi.updateMine, 'Could not save profile.'),
    saveEducation: useMutation(saveEducation, 'Failed to save education record.'),
    removeEducation: useMutation(profileApi.removeEducation, 'Could not remove education record.'),
    saveExperience: useMutation(saveExperience, 'Failed to save experience record.'),
    removeExperience: useMutation(profileApi.removeExperience, 'Could not remove experience record.'),
    addSkill: useMutation(profileApi.addSkill, 'Could not add skill.'),
    removeSkill: useMutation(profileApi.removeSkill, 'Could not remove skill.'),
    uploadPhoto: useMutation(profileApi.uploadPhoto, 'Photo upload failed'),
  };
}
