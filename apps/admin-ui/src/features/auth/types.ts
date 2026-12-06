export interface AuthRole {
  id: string;
  name: string;
  display_name: string;
  is_system: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  roles: AuthRole[];
  permissions: string[];
  created_at?: string;
  updated_at?: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  expiresAt: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ProfileInput {
  name?: string;
  email?: string;
  current_password?: string;
  password?: string;
  password_confirmation?: string;
}

export interface AuthService {
  login(input: LoginInput): Promise<AuthSession>;
  logout(): Promise<void>;
  me(): Promise<AuthUser>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(input: { email: string; token: string; password: string }): Promise<void>;
  updateProfile(input: ProfileInput): Promise<AuthUser>;
}
