import { useMutation } from '@tanstack/react-query';
import type {
  ChangePasswordInput,
  DeleteAccountInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '@cvforge/types';
import { authService } from '../services/auth.service';

/** Account actions. The signed-in user itself lives in the web app's AuthProvider. */
export function useUpdateProfile() {
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => authService.updateProfile(input),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => authService.changePassword(input),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (input: DeleteAccountInput) => authService.deleteAccount(input),
  });
}

/** Asks the API to email a password-reset link. It answers the same whether or not the email exists. */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => authService.forgotPassword(input),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => authService.resetPassword(input),
  });
}
