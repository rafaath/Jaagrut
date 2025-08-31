import { QueryCtx, MutationCtx } from "./_generated/server";

// Helper function to get the current user with profile by email
export async function getCurrentUserByEmail(ctx: QueryCtx | MutationCtx, email: string | null | undefined) {
  if (!email) {
    return null;
  }

  // Get user from database using filter (index not ready yet)
  const user = await ctx.db
    .query("users")
    .filter((q) => q.eq(q.field("email"), email))
    .first();
    
  if (!user) {
    return null;
  }

  // Get user profile
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .first();

  if (!profile) {
    // Create profile if it doesn't exist (only in mutations)
    if ("insert" in ctx.db) {
      const allProfiles = await ctx.db.query("userProfiles").collect();
      const isFirstUser = allProfiles.length === 0;

      const profileId = await ctx.db.insert("userProfiles", {
        userId: user._id,
        role: isFirstUser ? "admin" : "student", // First user is admin, others default to student
        organizationId: undefined,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isActive: true,
      });

      const newProfile = await ctx.db.get(profileId);
      return {
        ...user,
        ...newProfile,
        _id: user._id,
      } as any;
    }
    return null;
  }

  return {
    ...user,
    ...profile,
    _id: user._id,
  } as any;
}

// Keep the old getCurrentUser for compatibility but mark as deprecated
export async function getCurrentUser(ctx: QueryCtx | MutationCtx) {
  // This function now requires email to be passed explicitly
  // Return null as we can't get the user without email
  return null;
}

export async function requireUser(ctx: QueryCtx | MutationCtx, email?: string) {
  const user = email ? await getCurrentUserByEmail(ctx, email) : await getCurrentUser(ctx);
  if (!user) {
    throw new Error("Unauthorized: Authentication required");
  }
  return user as any;
}

export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  roles: Array<"admin" | "client" | "teacher" | "student">,
  email?: string
) {
  const user = await requireUser(ctx, email);
  if (!roles.includes(user.role)) {
    throw new Error(
      `Unauthorized: Required role ${roles.join(" or ")}, but user has role ${user.role}`
    );
  }
  return user as any;
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx, email?: string) {
  return requireRole(ctx, ["admin"], email);
}

export async function requireClient(ctx: QueryCtx | MutationCtx, email?: string) {
  return requireRole(ctx, ["client", "admin"], email); // Admin can do everything a client can
}

export async function requireTeacher(ctx: QueryCtx | MutationCtx, email?: string) {
  return requireRole(ctx, ["teacher", "client", "admin"], email); // Higher roles have teacher permissions
}

export async function requireStudent(ctx: QueryCtx | MutationCtx, email?: string) {
  return requireRole(ctx, ["student", "teacher", "client", "admin"], email); // All roles have student permissions
}

// Check if user belongs to a specific organization
export async function canAccessOrganization(
  ctx: QueryCtx | MutationCtx,
  organizationId: string,
  email?: string
): Promise<boolean> {
  const user = email ? await getCurrentUserByEmail(ctx, email) : await getCurrentUser(ctx);
  if (!user) return false;

  // Admin can access all organizations
  if (user.role === "admin") return true;

  // Client can access their own organization
  if (user.role === "client" && user.organizationId === organizationId) return true;

  // Teacher and student can access their assigned organization
  if ((user.role === "teacher" || user.role === "student") && user.organizationId === organizationId) {
    return true;
  }

  return false;
}