import { User, UserProfile } from '../types/User';
import { StorageService } from './StorageService';
import { ValidationService } from './ValidationService';

export class AuthService {
  private static readonly USERS_KEY = 'app_users';
  private static readonly PROFILES_KEY = 'app_profiles';
  private static readonly CURRENT_USER_KEY = 'current_user';
  private static readonly SESSION_KEY = 'user_session';

  static async signup(email: string, password: string, fullName: string): Promise<User | null> {
    try {
      // Validate input
      if (!ValidationService.isValidEmail(email)) {
        throw new Error('Invalid email format');
      }
      
      if (!ValidationService.isValidPassword(password)) {
        throw new Error('Password must be at least 6 characters');
      }

      // Check if user already exists
      const existingUsers = StorageService.getItem<User[]>(this.USERS_KEY) || [];
      const userExists = existingUsers.some(user => user.email === email);
      
      if (userExists) {
        throw new Error('User already exists');
      }

      // Create new user
      const newUser: User = {
        id: this.generateId(),
        email,
        password: this.hashPassword(password), // In real app, use proper hashing
        fullName,
        createdAt: new Date().toISOString()
      };

      // Store user
      existingUsers.push(newUser);
      StorageService.setItem(this.USERS_KEY, existingUsers);

      // Set session
      this.setCurrentUser(newUser);
      
      return newUser;
    } catch (error) {
      throw error;
    }
  }

  static async login(email: string, password: string): Promise<User | null> {
    try {
      const users = StorageService.getItem<User[]>(this.USERS_KEY) || [];
      const user = users.find(u => u.email === email && u.password === this.hashPassword(password));
      
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Set session
      this.setCurrentUser(user);
      
      return user;
    } catch (error) {
      throw error;
    }
  }

  static logout(): void {
    StorageService.removeItem(this.CURRENT_USER_KEY);
    StorageService.removeItem(this.SESSION_KEY);
  }

  static getCurrentUser(): User | null {
    return StorageService.getItem<User>(this.CURRENT_USER_KEY);
  }

  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    const profiles = StorageService.getItem<UserProfile[]>(this.PROFILES_KEY) || [];
    return profiles.find(profile => profile.userId === userId) || null;
  }

  static async createUserProfile(profileData: UserProfile): Promise<UserProfile> {
    const profiles = StorageService.getItem<UserProfile[]>(this.PROFILES_KEY) || [];
    profiles.push(profileData);
    StorageService.setItem(this.PROFILES_KEY, profiles);
    return profileData;
  }

  static async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<UserProfile | null> {
    const profiles = StorageService.getItem<UserProfile[]>(this.PROFILES_KEY) || [];
    const profileIndex = profiles.findIndex(profile => profile.userId === userId);
    
    if (profileIndex === -1) {
      return null;
    }

    profiles[profileIndex] = { ...profiles[profileIndex], ...profileData };
    StorageService.setItem(this.PROFILES_KEY, profiles);
    
    return profiles[profileIndex];
  }

  private static setCurrentUser(user: User): void {
    const sessionData = {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      loginTime: new Date().toISOString()
    };
    
    StorageService.setItem(this.CURRENT_USER_KEY, user);
    StorageService.setItem(this.SESSION_KEY, sessionData);
  }

  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private static hashPassword(password: string): string {
    // Simple hash for demo purposes - use proper hashing in production
    return btoa(password + 'salt');
  }
}