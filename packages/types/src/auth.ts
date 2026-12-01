export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}
export interface SignUpInput {
  email: string;
  password: string;
  name?: string;
}
export interface LoginInput {
  email: string;
  password: string;
}
export interface AuthResponse {
  token: string;
  user: AuthUser;
}
export interface UpdateProfileInput {
  name: string;
}
export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
export interface DeleteAccountInput {
  password: string;
}
export interface ForgotPasswordInput {
  email: string;
}
export interface ResetPasswordInput {
  token: string;
  password: string;
}
