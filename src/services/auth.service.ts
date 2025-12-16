import { supabase } from '../config/supabase.js';
import { prisma } from '../prisma.js';
import { AppError } from '../types/index.js';
import { SignupInput, LoginInput } from '../validators/auth.validator.js';

export class AuthService {
  async signup(input: SignupInput) {
    const { email, password } = input;

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      throw new AppError(400, error.message);
    }

    // Create profile in database
    await prisma.profile.create({
      data: {
        id: data.user.id,
        email: data.user.email!,
      },
    });

    return { user: data.user };
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new AppError(401, error.message);
    }

    return { session: data.session, user: data.user };
  }

  async getProfile(userId: string) {
    const profile = await prisma.profile.findUnique({
      where: { id: userId },
    });

    if (!profile) {
      throw new AppError(404, 'Profile not found');
    }

    return profile;
  }
}

export const authService = new AuthService();
