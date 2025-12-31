import { z } from 'zod';

// Auth Schemas
export const signupSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100),
  name: z.string().min(1).max(100)
});

export const signinSchema = z.object({
  username: z.string(),
  password: z.string()
});

export type SignupInput = z.infer<typeof signupSchema>;
export type SigninInput = z.infer<typeof signinSchema>;
