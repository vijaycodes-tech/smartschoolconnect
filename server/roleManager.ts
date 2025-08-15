import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

// Role assignment logic based on email patterns or manual assignment
export async function assignUserRole(email: string, userId: string): Promise<'student' | 'teacher' | 'admin'> {
  // Check if user already has a role assigned
  const existingUser = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (existingUser.length > 0 && existingUser[0].role !== 'student') {
    return existingUser[0].role as 'student' | 'teacher' | 'admin';
  }

  // Simple role assignment logic based on email patterns
  // You can modify this logic based on your school's requirements
  if (email?.includes('teacher') || email?.includes('staff') || email?.includes('faculty')) {
    return 'teacher';
  }
  
  if (email?.includes('admin') || email?.includes('principal') || email?.includes('headmaster')) {
    return 'admin';
  }

  // For demo purposes, let's assign roles based on specific email patterns
  if (email?.startsWith('teacher.') || email?.startsWith('prof.') || email?.endsWith('.teacher@')) {
    return 'teacher';
  }

  if (email?.startsWith('admin.') || email?.endsWith('.admin@')) {
    return 'admin';
  }

  // Default to student
  return 'student';
}

// Manual role update function for admin use
export async function updateUserRole(userId: string, newRole: 'student' | 'teacher' | 'admin'): Promise<void> {
  await db
    .update(users)
    .set({ 
      role: newRole, 
      updatedAt: new Date() 
    })
    .where(eq(users.id, userId));
}

// Get users by role
export async function getUsersByRole(role: 'student' | 'teacher' | 'admin') {
  return await db
    .select()
    .from(users)
    .where(eq(users.role, role));
}