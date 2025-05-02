import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeadSchema, insertVisitSchema, insertWorkerRoleSchema, insertTerritorySchema } from "@shared/schema";
import { z } from "zod";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all leads
  app.get("/api/leads", async (req, res) => {
    try {
      const leads = await storage.getAllLeads();
      res.json(leads);
    } catch (error) {
      res.status(500).json({ message: "Failed to get leads" });
    }
  });

  // Get lead by ID
  app.get("/api/leads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lead ID" });
      }
      const lead = await storage.getLead(id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json(lead);
    } catch (error) {
      res.status(500).json({ message: "Failed to get lead" });
    }
  });

  // Create a new lead
  app.post("/api/leads", async (req, res) => {
    try {
      const data = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(data);
      res.status(201).json(lead);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid lead data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  // Update a lead
  app.patch("/api/leads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lead ID" });
      }
      
      const data = insertLeadSchema.partial().parse(req.body);
      const lead = await storage.updateLead(id, data);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      
      res.json(lead);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid lead data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update lead" });
    }
  });

  // Delete a lead
  app.delete("/api/leads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lead ID" });
      }
      
      const success = await storage.deleteLead(id);
      if (!success) {
        return res.status(404).json({ message: "Lead not found" });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // Get all territories
  app.get("/api/territories", async (req, res) => {
    try {
      const territories = await storage.getAllTerritories();
      res.json(territories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get territories" });
    }
  });

  // Create a new territory
  app.post("/api/territories", async (req, res) => {
    try {
      const data = insertTerritorySchema.parse(req.body);
      const territory = await storage.createTerritory(data);
      res.status(201).json(territory);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid territory data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create territory" });
    }
  });

  // Get all worker roles
  app.get("/api/worker-roles", async (req, res) => {
    try {
      const workerRoles = await storage.getAllWorkerRoles();
      res.json(workerRoles);
    } catch (error) {
      res.status(500).json({ message: "Failed to get worker roles" });
    }
  });

  // Get worker roles by industry
  app.get("/api/worker-roles/:industry", async (req, res) => {
    try {
      const industry = req.params.industry;
      const workerRoles = await storage.getWorkerRolesByIndustry(industry);
      res.json(workerRoles);
    } catch (error) {
      res.status(500).json({ message: "Failed to get worker roles" });
    }
  });

  // Create a new visit
  app.post("/api/visits", async (req, res) => {
    try {
      const data = insertVisitSchema.parse(req.body);
      const visit = await storage.createVisit(data);
      
      // Update lead status based on deal outcome
      if (data.dealOutcome) {
        await storage.updateLeadAfterVisit(data.leadId, data.dealOutcome);
      }
      
      res.status(201).json(visit);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid visit data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create visit" });
    }
  });

  // Get visits by lead ID
  app.get("/api/leads/:id/visits", async (req, res) => {
    try {
      const leadId = parseInt(req.params.id);
      if (isNaN(leadId)) {
        return res.status(400).json({ message: "Invalid lead ID" });
      }
      
      const visits = await storage.getVisitsByLeadId(leadId);
      res.json(visits);
    } catch (error) {
      res.status(500).json({ message: "Failed to get visits" });
    }
  });

  // Get current user (for now just a mock user)
  app.get("/api/me", async (req, res) => {
    try {
      const user = await storage.getCurrentUser();
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get current user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
