import { 
  DealOutcome,
  LeadStatus,
  leads,
  type Lead, 
  type InsertLead,
  territories,
  type Territory,
  type InsertTerritory,
  visits,
  type Visit,
  type InsertVisit,
  workerRoles,
  type WorkerRole,
  type InsertWorkerRole,
  users,
  type User
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<User, "id">): Promise<User>;
  getCurrentUser(): Promise<User>;

  // Lead methods
  getAllLeads(): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: number, lead: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: number): Promise<boolean>;
  updateLeadAfterVisit(id: number, dealOutcome: string): Promise<Lead | undefined>;

  // Territory methods
  getAllTerritories(): Promise<Territory[]>;
  getTerritory(id: number): Promise<Territory | undefined>;
  createTerritory(territory: InsertTerritory): Promise<Territory>;

  // Visit methods
  createVisit(visit: InsertVisit): Promise<Visit>;
  getVisitsByLeadId(leadId: number): Promise<Visit[]>;

  // Worker role methods
  getAllWorkerRoles(): Promise<WorkerRole[]>;
  getWorkerRolesByIndustry(industry: string): Promise<WorkerRole[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private leads: Map<number, Lead>;
  private territories: Map<number, Territory>;
  private visits: Map<number, Visit>;
  private workerRoles: Map<number, WorkerRole>;
  
  private userCurrentId: number;
  private leadCurrentId: number;
  private territoryCurrentId: number;
  private visitCurrentId: number;
  private workerRoleCurrentId: number;

  constructor() {
    this.users = new Map();
    this.leads = new Map();
    this.territories = new Map();
    this.visits = new Map();
    this.workerRoles = new Map();
    
    this.userCurrentId = 1;
    this.leadCurrentId = 1;
    this.territoryCurrentId = 1;
    this.visitCurrentId = 1;
    this.workerRoleCurrentId = 1;
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(userData: Omit<User, "id">): Promise<User> {
    const id = this.userCurrentId++;
    const user: User = { ...userData, id };
    this.users.set(id, user);
    return user;
  }

  async getCurrentUser(): Promise<User> {
    // For now, return a default user for testing
    const defaultUser = this.users.get(1);
    if (!defaultUser) {
      throw new Error("Default user not found");
    }
    return defaultUser;
  }

  // Lead methods
  async getAllLeads(): Promise<Lead[]> {
    return Array.from(this.leads.values());
  }

  async getLead(id: number): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async createLead(leadData: InsertLead): Promise<Lead> {
    const id = this.leadCurrentId++;
    const now = new Date();
    const lead: Lead = {
      ...leadData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.leads.set(id, lead);
    return lead;
  }

  async updateLead(id: number, leadData: Partial<InsertLead>): Promise<Lead | undefined> {
    const lead = this.leads.get(id);
    if (!lead) return undefined;
    
    const updatedLead: Lead = {
      ...lead,
      ...leadData,
      updatedAt: new Date(),
    };
    
    this.leads.set(id, updatedLead);
    return updatedLead;
  }

  async deleteLead(id: number): Promise<boolean> {
    return this.leads.delete(id);
  }

  async updateLeadAfterVisit(id: number, dealOutcome: string): Promise<Lead | undefined> {
    const lead = this.leads.get(id);
    if (!lead) return undefined;
    
    // Update lead status based on deal outcome
    let newStatus = lead.status;
    const now = new Date();
    
    switch (dealOutcome) {
      case DealOutcome.YES:
        newStatus = LeadStatus.GREEN;
        break;
      case DealOutcome.MAYBE:
        newStatus = LeadStatus.YELLOW;
        break;
      case DealOutcome.NO:
        newStatus = LeadStatus.RED;
        break;
    }
    
    const updatedLead: Lead = {
      ...lead,
      status: newStatus,
      dealOutcome,
      lastVisited: now,
      updatedAt: now,
    };
    
    this.leads.set(id, updatedLead);
    return updatedLead;
  }

  // Territory methods
  async getAllTerritories(): Promise<Territory[]> {
    return Array.from(this.territories.values());
  }

  async getTerritory(id: number): Promise<Territory | undefined> {
    return this.territories.get(id);
  }

  async createTerritory(territoryData: InsertTerritory): Promise<Territory> {
    const id = this.territoryCurrentId++;
    const territory: Territory = { ...territoryData, id };
    this.territories.set(id, territory);
    return territory;
  }

  // Visit methods
  async createVisit(visitData: InsertVisit): Promise<Visit> {
    const id = this.visitCurrentId++;
    const visit: Visit = {
      ...visitData,
      id,
      createdAt: new Date(),
    };
    this.visits.set(id, visit);
    return visit;
  }

  async getVisitsByLeadId(leadId: number): Promise<Visit[]> {
    return Array.from(this.visits.values()).filter(
      (visit) => visit.leadId === leadId
    );
  }

  // Worker role methods
  async getAllWorkerRoles(): Promise<WorkerRole[]> {
    return Array.from(this.workerRoles.values());
  }

  async getWorkerRolesByIndustry(industry: string): Promise<WorkerRole[]> {
    return Array.from(this.workerRoles.values()).filter(
      (role) => role.industry === industry
    );
  }

  // Initialize sample data
  private initializeSampleData() {
    // Create a sample user
    const user: User = {
      id: this.userCurrentId++,
      username: "alex.morgan",
      password: "password123", // In a real app, this would be hashed
      fullName: "Alex Morgan",
      role: "Sales Representative",
      avatar: ""
    };
    this.users.set(user.id, user);

    // Create sample territories
    const territories: Territory[] = [
      {
        id: this.territoryCurrentId++,
        name: "North Region",
        zipCodes: ["97210", "97211", "97217"],
        assignedTo: user.id,
        color: "#3b82f6"
      },
      {
        id: this.territoryCurrentId++,
        name: "South Region",
        zipCodes: ["97219", "97220", "97221"],
        assignedTo: user.id,
        color: "#f59e0b"
      },
      {
        id: this.territoryCurrentId++,
        name: "East Region",
        zipCodes: ["97214", "97215", "97216"],
        assignedTo: user.id,
        color: "#10b981"
      },
      {
        id: this.territoryCurrentId++,
        name: "West Region",
        zipCodes: ["97201", "97204", "97205"],
        assignedTo: user.id,
        color: "#ef4444"
      }
    ];
    
    territories.forEach(territory => {
      this.territories.set(territory.id, territory);
    });

    // Create sample leads
    const sampleLeads: Omit<Lead, "id">[] = [
      {
        name: "Pacific Distribution Center",
        address: "23 Industrial Parkway, Portland, OR 97214",
        zipCode: "97214",
        lat: "45.523",
        lng: "-122.676",
        status: "green",
        industry: "logistics",
        contactName: "Maria Thompson",
        contactPhone: "(503) 555-7890",
        companySize: "150-200 employees",
        lastVisited: new Date("2023-05-15"),
        dealOutcome: "yes",
        territoryId: territories[2].id,
        createdAt: new Date("2023-01-15"),
        updatedAt: new Date("2023-05-15")
      },
      {
        name: "Columbia Shipping Hub",
        address: "175 Riverside Drive, Portland, OR 97211",
        zipCode: "97211",
        lat: "45.533",
        lng: "-122.686",
        status: "yellow",
        industry: "logistics",
        contactName: "David Wilson",
        contactPhone: "(503) 555-2121",
        companySize: "75-100 employees",
        lastVisited: new Date("2023-04-08"),
        dealOutcome: "maybe",
        territoryId: territories[0].id,
        createdAt: new Date("2023-01-10"),
        updatedAt: new Date("2023-04-08")
      },
      {
        name: "Eastside Storage Facility",
        address: "415 Commerce Street, Portland, OR 97216",
        zipCode: "97216",
        lat: "45.513",
        lng: "-122.656",
        status: "red",
        industry: "logistics",
        contactName: "Robert Chen",
        contactPhone: "(503) 555-8934",
        companySize: "50-75 employees",
        lastVisited: new Date("2023-06-02"),
        dealOutcome: "no",
        territoryId: territories[2].id,
        createdAt: new Date("2023-02-20"),
        updatedAt: new Date("2023-06-02")
      },
      {
        name: "Northwest Logistics Center",
        address: "82 Industrial Way, Portland, OR 97210",
        zipCode: "97210",
        lat: "45.543",
        lng: "-122.696",
        status: "gray",
        industry: null,
        contactName: null,
        contactPhone: null,
        companySize: null,
        lastVisited: null,
        dealOutcome: null,
        territoryId: territories[0].id,
        createdAt: new Date("2023-03-01"),
        updatedAt: new Date("2023-03-01")
      },
      {
        name: "Bridgetown Warehouse",
        address: "951 Depot Road, Portland, OR 97219",
        zipCode: "97219",
        lat: "45.503",
        lng: "-122.666",
        status: "green",
        industry: "logistics",
        contactName: "Sarah Johnson",
        contactPhone: "(503) 555-4567",
        companySize: "100-150 employees",
        lastVisited: new Date("2023-05-27"),
        dealOutcome: "yes",
        territoryId: territories[1].id,
        createdAt: new Date("2023-02-10"),
        updatedAt: new Date("2023-05-27")
      }
    ];

    sampleLeads.forEach(leadData => {
      const id = this.leadCurrentId++;
      const lead: Lead = { ...leadData, id };
      this.leads.set(id, lead);
    });

    // Create sample worker roles for different industries
    const logisticsRoles: InsertWorkerRole[] = [
      { industry: "logistics", role: "Warehouse Workers", available: 78, rate: "$16-18/hr" },
      { industry: "logistics", role: "Forklift Operators", available: 45, rate: "$18-22/hr" },
      { industry: "logistics", role: "Pickers/Packers", available: 63, rate: "$15-17/hr" },
      { industry: "logistics", role: "Shipping/Receiving", available: 32, rate: "$16-19/hr" }
    ];

    const manufacturingRoles: InsertWorkerRole[] = [
      { industry: "manufacturing", role: "Assembly Line Workers", available: 52, rate: "$17-20/hr" },
      { industry: "manufacturing", role: "Quality Control", available: 28, rate: "$19-23/hr" },
      { industry: "manufacturing", role: "Machine Operators", available: 37, rate: "$18-22/hr" },
      { industry: "manufacturing", role: "Production Assistants", available: 43, rate: "$16-18/hr" }
    ];

    const retailRoles: InsertWorkerRole[] = [
      { industry: "retail", role: "Store Associates", available: 85, rate: "$15-17/hr" },
      { industry: "retail", role: "Stockroom Workers", available: 47, rate: "$15-18/hr" },
      { industry: "retail", role: "Cashiers", available: 68, rate: "$15-16/hr" },
      { industry: "retail", role: "Sales Associates", available: 55, rate: "$16-20/hr" }
    ];

    [...logisticsRoles, ...manufacturingRoles, ...retailRoles].forEach(roleData => {
      const id = this.workerRoleCurrentId++;
      const role: WorkerRole = { ...roleData, id };
      this.workerRoles.set(id, role);
    });
  }
}

export const storage = new MemStorage();
