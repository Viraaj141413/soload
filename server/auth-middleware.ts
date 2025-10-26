import { createClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';

const supabaseUrl = 'https://oprkojzvnvhwqwkmgloo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wcmtvanp2bnZod3F3a21nbG9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzUxNjksImV4cCI6MjA3NzA1MTE2OX0.7et5jEt8ftebbyQXzVevLi92mhEG74y0Kw9C1BDuIqI';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Extend Express Request to include userId and userToken
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userToken?: string;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or invalid authorization header' });
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    req.userId = user.id;
    req.userToken = token;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ message: 'Authentication failed' });
  }
}
