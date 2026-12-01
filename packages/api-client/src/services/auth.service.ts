import type {
  ApiResponse,
  AuthResponse,
  AuthUser,
  ChangePasswordInput,
  DeleteAccountInput,
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignUpInput,
  UpdateProfileInput,
} from '@cvforge/types';
import { getHttp } from '../http';
export const authService = {
  async signUp(input: SignUpInput): Promise<AuthResponse> {
    const { data } = await getHttp().post<ApiResponse<AuthResponse>>('/auth/signup', input);
    return data.data;
  },
  async login(input: LoginInput): Promise<AuthResponse> {
    const { data } = await getHttp().post<ApiResponse<AuthResponse>>('/auth/login', input);
    return data.data;
  },
  async me(): Promise<AuthUser> {
    const { data } = await getHttp().get<ApiResponse<AuthUser>>('/auth/me');
    return data.data;
  },
  async updateProfile(input: UpdateProfileInput): Promise<AuthUser> {
    const { data } = await getHttp().patch<ApiResponse<AuthUser>>('/auth/me', input);
    return data.data;
  },
  async changePassword(input: ChangePasswordInput): Promise<{ changed: true }> {
    const { data } = await getHttp().post<ApiResponse<{ changed: true }>>(
      '/auth/change-password',
      input,
    );
    return data.data;
  },
  async deleteAccount(input: DeleteAccountInput): Promise<{ deleted: true }> {
    const { data } = await getHttp().delete<ApiResponse<{ deleted: true }>>('/auth/me', {
      data: input,
    });
    return data.data;
  },
  async forgotPassword(input: ForgotPasswordInput): Promise<{ sent: true }> {
    const { data } = await getHttp().post<ApiResponse<{ sent: true }>>(
      '/auth/forgot-password',
      input,
    );
    return data.data;
  },
  async resetPassword(input: ResetPasswordInput): Promise<{ reset: true }> {
    const { data } = await getHttp().post<ApiResponse<{ reset: true }>>(
      '/auth/reset-password',
      input,
    );
    return data.data;
  },
};
