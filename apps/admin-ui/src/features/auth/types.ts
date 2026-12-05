export interface AuthUser {
  id: string;
  name: string;
  email: string;
  title: string;
  roleId: string;
  roleName: string;
  permissions: string[];
}

export interface AuthSession {
  user: AuthUser;
  expiresAt: number;
  mode: "demo" | "session";
  accessToken?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ProfileInput {
  name: string;
  email: string;
  title: string;
}

export interface AuthService {
  login(input: LoginInput): Promise<AuthSession>;
  logout(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(input: { email: string; password: string }): Promise<void>;
  updateProfile(user: AuthUser, input: ProfileInput): Promise<AuthUser>;
}
