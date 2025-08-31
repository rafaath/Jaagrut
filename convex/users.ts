import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUserByEmail, requireAdmin, requireUser, requireClient } from "./auth";

// Sync user from Better Auth to Convex
export const syncUser = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log("syncUser: Called with args:", args);
    
    // Check if user exists
    let user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (!user) {
      console.log("syncUser: Creating new user for email:", args.email);
      // Create new user
      const userId = await ctx.db.insert("users", {
        email: args.email,
        name: args.name,
        image: args.image,
        emailVerificationTime: Date.now(),
        isAnonymous: false,
      });
      user = await ctx.db.get(userId);
      console.log("syncUser: New user created with ID:", userId);
    } else {
      console.log("syncUser: Updating existing user:", user._id);
      // Update existing user
      await ctx.db.patch(user._id, {
        name: args.name || user.name,
        image: args.image || user.image,
      });
    }

    if (!user) return null;

    // Check if profile exists
    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();

    if (!profile) {
      // Create profile
      const allProfiles = await ctx.db.query("userProfiles").collect();
      const isFirstUser = allProfiles.length === 0;
      
      console.log("syncUser: Creating profile for user, isFirstUser:", isFirstUser);

      const profileId = await ctx.db.insert("userProfiles", {
        userId: user._id,
        role: isFirstUser ? "admin" : "student",
        organizationId: undefined,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isActive: true,
      });
      
      console.log("syncUser: Profile created with ID:", profileId);
    } else {
      console.log("syncUser: Profile already exists:", profile._id);
    }

    console.log("syncUser: Completed successfully for user:", user._id);
    return user;
  },
});

// Get current user profile
export const getCurrentUserProfile = query({
  args: {
    email: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // If no email provided, return null immediately
    if (!args.email) {
      console.log("getCurrentUserProfile: No email provided, returning null");
      return null;
    }
    
    console.log("getCurrentUserProfile: Fetching user with email:", args.email);
    
    // Query user directly using filter (index not applied yet)
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();
    
    if (!user) {
      console.log("getCurrentUserProfile: User not found for email:", args.email);
      return null;
    }
    
    console.log("getCurrentUserProfile: Found user:", user._id);
    
    // Get user profile
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
    
    if (!profile) {
      console.log("getCurrentUserProfile: Profile not found for user:", user._id);
      return null;
    }
    
    console.log("getCurrentUserProfile: Found profile:", profile._id);
    
    // Combine user and profile data
    return {
      ...user,
      ...profile,
      _id: user._id,
    };
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.email);
    
    // Update user table
    await ctx.db.patch(user._id, {
      name: args.name,
      phone: args.phone,
    });
    
    // Update profile's updatedAt
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
    
    if (profile) {
      await ctx.db.patch(profile._id, {
        updatedAt: Date.now(),
      });
    }
    
    return { success: true };
  },
});

// Admin: Update user role
export const updateUserRole = mutation({
  args: {
    adminEmail: v.string(),
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("client"), v.literal("teacher"), v.literal("student")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminEmail);
    
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    
    if (!profile) {
      throw new Error("User profile not found");
    }
    
    await ctx.db.patch(profile._id, {
      role: args.role,
      updatedAt: Date.now(),
    });
    
    return { success: true };
  },
});

// Admin/Client: Update user organization
export const updateUserOrganization = mutation({
  args: {
    requestorEmail: v.string(),
    userId: v.id("users"),
    organizationId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const requestor = await requireClient(ctx, args.requestorEmail);
    
    // If requestor is a client, they can only assign users to their own organization
    if (requestor.role === "client" && args.organizationId !== requestor.organizationId) {
      throw new Error("Clients can only assign users to their own organization");
    }
    
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    
    if (!profile) {
      throw new Error("User profile not found");
    }
    
    await ctx.db.patch(profile._id, {
      organizationId: args.organizationId,
      updatedAt: Date.now(),
    });
    
    return { success: true };
  },
});

// Admin: Get all users
export const getAllUsers = query({
  args: {
    adminEmail: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.adminEmail);
    
    const users = await ctx.db.query("users").collect();
    const profiles = await ctx.db.query("userProfiles").collect();
    
    const usersWithProfiles = users.map(user => {
      const profile = profiles.find(p => p.userId === user._id);
      return {
        ...user,
        ...profile,
        _id: user._id,
      };
    });
    
    return usersWithProfiles;
  },
});

// Client: Get users in organization
export const getOrganizationUsers = query({
  args: {
    requestorEmail: v.string(),
    organizationId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const requestor = await requireClient(ctx, args.requestorEmail);
    
    // Determine which organization to query
    let targetOrgId = args.organizationId;
    if (requestor.role === "client") {
      // Clients can only see their own organization
      targetOrgId = requestor.organizationId;
    }
    
    if (!targetOrgId) {
      return [];
    }
    
    // Get all profiles in the organization
    const profiles = await ctx.db
      .query("userProfiles")
      .withIndex("by_organizationId", (q) => q.eq("organizationId", targetOrgId))
      .collect();
    
    // Get corresponding users
    const usersWithProfiles = await Promise.all(
      profiles.map(async (profile) => {
        const user = await ctx.db.get(profile.userId);
        return {
          ...user,
          ...profile,
          _id: profile.userId,
        };
      })
    );
    
    return usersWithProfiles.filter(Boolean);
  },
});

// Get users by role
export const getUsersByRole = query({
  args: {
    requestorEmail: v.string(),
    role: v.union(v.literal("admin"), v.literal("client"), v.literal("teacher"), v.literal("student")),
  },
  handler: async (ctx, args) => {
    const requestor = await requireAdmin(ctx, args.requestorEmail);
    
    // Get all profiles with the specified role
    const profiles = await ctx.db
      .query("userProfiles")
      .withIndex("by_role", (q) => q.eq("role", args.role))
      .collect();
    
    // Get corresponding users
    const usersWithProfiles = await Promise.all(
      profiles.map(async (profile) => {
        const user = await ctx.db.get(profile.userId);
        return {
          ...user,
          ...profile,
          _id: profile.userId,
        };
      })
    );
    
    return usersWithProfiles.filter(Boolean);
  },
});

// Toggle user active status
export const toggleUserActive = mutation({
  args: {
    requestorEmail: v.string(),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const requestor = await requireClient(ctx, args.requestorEmail);
    
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    
    if (!profile) {
      throw new Error("User profile not found");
    }
    
    // If requestor is a client, verify the user belongs to their organization
    if (requestor.role === "client" && profile.organizationId !== requestor.organizationId) {
      throw new Error("You can only manage users in your own organization");
    }
    
    await ctx.db.patch(profile._id, {
      isActive: !profile.isActive,
      updatedAt: Date.now(),
    });
    
    return { success: true, isActive: !profile.isActive };
  },
});

// Debug: List all users (temporary - remove in production)
export const debugListAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    console.log("DEBUG: All users in database:", users);
    return users.map(u => ({
      id: u._id,
      email: u.email,
      name: u.name
    }));
  },
});