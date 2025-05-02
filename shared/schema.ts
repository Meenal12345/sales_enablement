import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Status types
export const LeadStatus = {
  GREEN: "green", // Already visited but didn't request referral in last 3 months
  YELLOW: "yellow", // Denied Instawork over 3 months ago
  RED: "red", // Denied in last 3 months
  GRAY: "gray", // Not tapped yet
} as const;

export type LeadStatusType = typeof LeadStatus[keyof typeof LeadStatus];

// Deal outcome types
export const DealOutcome = {
  YES: "yes",
  MAYBE: "maybe",
  NO: "no",
  UNKNOWN: "unknown",
} as const;

export type DealOutcomeType = typeof DealOutcome[keyof typeof DealOutcome];

// Industry types
export const Industry = {
  LOGISTICS: "logistics",
  MANUFACTURING: "manufacturing",
  RETAIL: "retail",
  FOOD_BEVERAGE: "food_beverage",
  CONSTRUCTION: "construction",
  HEALTHCARE: "healthcare",
  OTHER: "other",
} as const;

export type IndustryType = typeof Industry[keyof typeof Industry];

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(),
  avatar: text("avatar"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  fullName: true,
  role: true,
  avatar: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Territory schema
export const territories = pgTable("territories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  zipCodes: text("zip_codes").array().notNull(),
  assignedTo: integer("assigned_to").notNull(),
  color: text("color").notNull(),
});

export const insertTerritorySchema = createInsertSchema(territories).pick({
  name: true,
  zipCodes: true,
  assignedTo: true,
  color: true,
});

export type InsertTerritory = z.infer<typeof insertTerritorySchema>;
export type Territory = typeof territories.$inferSelect;

// Lead schema
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  zipCode: text("zip_code").notNull(),
  lat: text("lat").notNull(),
  lng: text("lng").notNull(),
  status: text("status").notNull(), // green, yellow, red, gray
  industry: text("industry"),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  companySize: text("company_size"),
  lastVisited: timestamp("last_visited"),
  dealOutcome: text("deal_outcome"),
  territoryId: integer("territory_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

// Visit schema
export const visits = pgTable("visits", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull(),
  userId: integer("user_id").notNull(),
  visitDate: timestamp("visit_date").notNull(),
  managerMet: boolean("manager_met"),
  laborNeeded: boolean("labor_needed"),
  notes: text("notes"),
  audioNote: text("audio_note"), // URL to stored audio file
  dealOutcome: text("deal_outcome"), // yes, maybe, no
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVisitSchema = createInsertSchema(visits).omit({
  id: true,
  createdAt: true,
});

export type InsertVisit = z.infer<typeof insertVisitSchema>;
export type Visit = typeof visits.$inferSelect;

// Worker availability schema
export const workerRoles = pgTable("worker_roles", {
  id: serial("id").primaryKey(),
  industry: text("industry").notNull(),
  role: text("role").notNull(),
  available: integer("available").notNull(),
  rate: text("rate"),
});

export const insertWorkerRoleSchema = createInsertSchema(workerRoles).omit({
  id: true,
});

export type InsertWorkerRole = z.infer<typeof insertWorkerRoleSchema>;
export type WorkerRole = typeof workerRoles.$inferSelect;
