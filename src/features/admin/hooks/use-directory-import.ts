import { useCallback } from 'react';
import { Platform } from 'react-native';

import { userImportApi } from '@/features/admin/api/user-import-api';
import {
  DIRECTORY_EXCEL_TEMPLATE_FILENAME,
  DIRECTORY_TEMPLATE_DIALOG_TITLE,
} from '@/features/admin/constants/admin.constants';
import { DIRECTORY_TEMPLATE_XLSX_BASE64 } from '@/features/admin/constants/directory-template.constants';
import { useCampusTenant } from '@/features/admin/hooks/use-campus-tenant';
import type { DirectoryImportFile, ImportBatchResult } from '@/features/admin/types/admin.types';
import { downloadBase64OnWeb, writeAndShareXlsxBase64 } from '@/features/admin/utils/xlsx-file';
import { type Mutation, useMutation } from '@/hooks/use-mutation';
import { UserFacingError } from '@/lib/api/api-error';

type UseDirectoryImportReturn = {
  downloadTemplate: Mutation<[], void>;
  upload: Mutation<[DirectoryImportFile], ImportBatchResult>;
};

/** CDRMS-style directory import: download the Excel template, fill it, upload it. */
export function useDirectoryImport(): UseDirectoryImportReturn {
  const { campusTenantId, canCallAdminApi } = useCampusTenant();

  const downloadTemplate = useCallback(async () => {
    const remote = canCallAdminApi ? await userImportApi.fetchTemplateBase64(campusTenantId) : null;
    const base64 = (remote || DIRECTORY_TEMPLATE_XLSX_BASE64).replace(/\s+/g, '');
    if (Platform.OS === 'web') {
      downloadBase64OnWeb(base64, DIRECTORY_EXCEL_TEMPLATE_FILENAME);
      return;
    }
    await writeAndShareXlsxBase64(base64, DIRECTORY_EXCEL_TEMPLATE_FILENAME, DIRECTORY_TEMPLATE_DIALOG_TITLE);
  }, [campusTenantId, canCallAdminApi]);

  const upload = useCallback(
    async (file: DirectoryImportFile) => {
      if (!canCallAdminApi) {
        throw new UserFacingError('Sign in with a real Super Admin account to upload. Mock tokens cannot import.');
      }
      return userImportApi.uploadDirectory(campusTenantId, file);
    },
    [campusTenantId, canCallAdminApi],
  );

  return {
    downloadTemplate: useMutation(downloadTemplate, 'Could not download the template.'),
    upload: useMutation(upload, 'Could not import the directory file'),
  };
}
