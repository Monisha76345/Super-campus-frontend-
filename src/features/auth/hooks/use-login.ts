import { useState } from 'react';

import { authApi } from '@/features/auth/api/auth-api';
import { isSuperAdminEmail, loginFormSchema } from '@/features/auth/schemas/auth.schema';
import { useAuthSession } from '@/features/auth/session/auth-session-provider';
import type { LoginFormErrors, UserSession } from '@/features/auth/types/auth.types';
import { useMutation } from '@/hooks/use-mutation';
import { fieldErrors } from '@/lib/validation/field-errors';

type UseLoginReturn = {
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  rememberMe: boolean;
  setRememberMe: (value: boolean) => void;
  errors: LoginFormErrors;
  serverError: string | null;
  isLoading: boolean;
  handleSubmit: (onSuccess?: (user: UserSession) => void, isSuperAdmin?: boolean) => Promise<void>;
};

export function useLogin(): UseLoginReturn {
  const { signIn } = useAuthSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const login = useMutation(authApi.login, 'An unexpected error occurred');

  const handleSubmit = async (onSuccess?: (user: UserSession) => void, isSuperAdmin?: boolean) => {
    const parsed = loginFormSchema.safeParse({
      email,
      password,
      rememberMe,
      isSuperAdmin: Boolean(isSuperAdmin) || isSuperAdminEmail(email),
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});

    try {
      const user = await login.mutate(parsed.data);
      await signIn(user, rememberMe);
      onSuccess?.(user);
    } catch {
      // `login.error` carries the message shown above the form.
    }
  };

  return {
    email,
    setEmail: (value) => {
      setEmail(value);
      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
    },
    password,
    setPassword: (value) => {
      setPassword(value);
      if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
    },
    rememberMe,
    setRememberMe,
    errors,
    serverError: login.error,
    isLoading: login.isPending,
    handleSubmit,
  };
}
