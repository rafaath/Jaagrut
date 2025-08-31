import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Define user roles enum - now includes client role
const userRoles = v.union(
  v.literal("admin"),
  v.literal("client"),
  v.literal("teacher"),
  v.literal("student")
);

export default defineSchema({
  // Better Auth tables - Core authentication system
  users: defineTable({
    name: v.optional(v.string()),
    email: v.string(), // Required for authentication
    phone: v.optional(v.string()),
    image: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  })
    .index("by_email", ["email"]), // Index for email-based lookups
  
  sessions: defineTable({
    sessionToken: v.string(),
    userId: v.id("users"),
    activeOrganizationId: v.optional(v.string()),
    expiresAt: v.number(),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
  })
    .index("by_sessionToken", ["sessionToken"])
    .index("by_userId", ["userId"]),
  
  accounts: defineTable({
    userId: v.id("users"),
    accountId: v.string(),
    providerId: v.string(),
    accessToken: v.optional(v.string()),
    refreshToken: v.optional(v.string()),
    idToken: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
    scope: v.optional(v.string()),
  })
    .index("by_userId", ["userId"])
    .index("by_providerId_accountId", ["providerId", "accountId"]),
  
  verificationTokens: defineTable({
    identifier: v.string(),
    token: v.string(),
    expiresAt: v.number(),
  })
    .index("by_identifier_token", ["identifier", "token"]),
  
  // User profile data with role hierarchy
  userProfiles: defineTable({
    userId: v.id("users"),
    role: userRoles,
    organizationId: v.optional(v.string()), // For client/teacher/student association
    createdAt: v.number(),
    updatedAt: v.number(),
    isActive: v.boolean(),
    metadata: v.optional(v.any()), // Flexible field for future extensions
  })
    .index("by_userId", ["userId"])
    .index("by_role", ["role"])
    .index("by_organizationId", ["organizationId"]),
});