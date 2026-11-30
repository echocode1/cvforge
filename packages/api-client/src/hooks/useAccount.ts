import { useMutation } from '@tanstack/react-query';
import type { ChangePasswordInput, DeleteAccountInput, UpdateProfileInput } from '@cvforge/types';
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
