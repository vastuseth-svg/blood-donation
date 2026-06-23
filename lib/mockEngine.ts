// ponytail: Simple central mock data engine using localStorage. No complex state managers.

export interface Camp {
  id: string;
  name: string;
  date: string;
  location: string;
  slots: number;
  registered: number;
}

export interface InventoryItem {
  id: string;
  bloodGroup: string;
  component: string;
  units: number;
  location: string;
  status: "Available" | "Quarantined" | "Expired" | "Under Testing" | "Reserved" | "Issued";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  action: string;
  entity: string;
}

export interface SystemConfig {
  minAge: number;
  maxAge: number;
  donationGapDays: number;
}

export interface AdverseEvent {
  id: string;
  type: "Donor Reaction" | "Transfusion Reaction";
  severity: "Mild" | "Moderate" | "Severe";
  description: string;
  relatedId: string;
  createdAt: string;
}

export interface DonorDeferral {
  id: string;
  donorId: string;
  name: string;
  reason: string;
  status: "Pending" | "Approved" | "Temporary Deferral" | "Permanent Deferral";
  date: string;
}

export interface User {
  id: string;
  phone: string;
  email?: string;
  role: "donor" | "hospital" | "staff" | "admin" | "medical";
  name?: string;
  age?: number;
  gender?: string;
  city?: string;
  bloodGroup?: string;
  lastDonationDate?: string;
  isVerified: boolean;
  status?: "Active" | "Suspended";
}

export interface Appointment {
  id: string;
  donorId: string;
  date: string;
  time: string;
  type: "camp" | "direct";
  targetId: string;
  location: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}

export interface LabTest {
  id: string;
  donationId: string;
  hiv: "Positive" | "Negative";
  hbv: "Positive" | "Negative";
  hcv: "Positive" | "Negative";
  remarks?: string;
  status: "Completed" | "Pending";
}

export interface DonationRecord {
  id: string;
  donorId: string;
  date: string;
  location: string;
  units: number;
  component: string;
  status: "Completed" | "Pending Test" | "Rejected" | "Processed";
  collectionType?: string;
  notes?: string;
}

export interface Session {
  user: User;
  token: string;
}

export interface BloodRequest {
  id: string;
  hospitalId: string;
  patientName: string;
  bloodGroup: string;
  component: string;
  units: number;
  urgency: "Normal" | "Urgent" | "Emergency";
  requiredBy: string;
  status: "Submitted" | "Under Review" | "Approved" | "Issued" | "Completed";
  reservedUnits?: string[];
  createdAt: string;
}

const INITIAL_CAMPS: Camp[] = [
  { id: "c1", name: "Mega Blood Donation Drive", date: "2026-07-05", location: "Pune Station Community Hall, Pune", slots: 100, registered: 85 },
  { id: "c2", name: "Lifesavers Camp", date: "2026-07-12", location: "Shivaji Nagar Metro Station, Pune", slots: 50, registered: 12 },
  { id: "c3", name: "Corporate Blood Donation", date: "2026-07-15", location: "Tech Park Phase 3, Hinjawadi", slots: 150, registered: 140 },
  { id: "c4", name: "Youth Red Cross Drive", date: "2026-07-20", location: "FC Road Campus, Pune", slots: 80, registered: 40 },
  { id: "c5", name: "City Hospital Blood Drive", date: "2026-07-25", location: "Andheri West, Mumbai", slots: 60, registered: 10 }
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: "i1", bloodGroup: "O-", component: "PRBC", units: 12, location: "Pune Blood Bank", status: "Available" },
  { id: "i2", bloodGroup: "O+", component: "PRBC", units: 45, location: "Pune Blood Bank", status: "Available" },
  { id: "i3", bloodGroup: "A+", component: "PRBC", units: 28, location: "Pune Blood Bank", status: "Available" },
  { id: "i4", bloodGroup: "B+", component: "RDP", units: 5, location: "Pune Blood Bank", status: "Available" },
  { id: "i5", bloodGroup: "O-", component: "FFP", units: 8, location: "Mumbai Central Storage", status: "Available" },
  { id: "i6", bloodGroup: "AB+", component: "PRBC", units: 15, location: "Mumbai Central Storage", status: "Available" },
  { id: "i7", bloodGroup: "O-", component: "PRBC", units: 3, location: "Nagpur District Bank", status: "Available" },
  { id: "i8", bloodGroup: "A-", component: "PRBC", units: 1, location: "Pune Blood Bank", status: "Quarantined" },
  { id: "i9", bloodGroup: "O+", component: "RDP", units: 0, location: "Pune Blood Bank", status: "Expired" }
];

const INITIAL_USERS: User[] = [
  { id: "u1", phone: "9876543210", email: "donor@test.com", role: "donor", name: "Rahul Sharma", age: 30, gender: "Male", city: "Pune", bloodGroup: "O+", lastDonationDate: "2026-02-15", isVerified: true, status: "Active" },
  { id: "u2", phone: "8765432109", email: "hospital@test.com", role: "hospital", name: "Ruby Hall Clinic", city: "Pune", isVerified: true, status: "Active" },
  { id: "u3", phone: "7654321098", email: "staff@test.com", role: "staff", name: "Technician Alok", city: "Nagpur", isVerified: true, status: "Active" },
  { id: "u4", phone: "6543210987", email: "medical@test.com", role: "medical", name: "Dr. Ananya Ray", city: "Nagpur", isVerified: true, status: "Active" },
  { id: "u5", phone: "5432109876", email: "admin@test.com", role: "admin", name: "System Admin", city: "Pune", isVerified: true, status: "Active" }
];

const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: "a1", donorId: "u1", date: "2026-07-12", time: "10:30 AM", type: "camp", targetId: "c2", location: "Shivaji Nagar Metro Station, Pune", status: "Scheduled" },
  { id: "a2", donorId: "u1", date: "2026-06-23", time: "09:00 AM", type: "direct", targetId: "Pune Blood Bank", location: "Pune Blood Bank", status: "Scheduled" }
];

const INITIAL_DONATIONS: DonationRecord[] = [
  { id: "d1", donorId: "u1", date: "2026-02-15", location: "Pune Station Community Hall, Pune", units: 1, component: "PRBC", status: "Completed" },
  { id: "d2", donorId: "u1", date: "2025-10-10", location: "Sassoon Hospital, Pune", units: 1, component: "PRBC", status: "Completed" },
  { id: "d3", donorId: "u1", date: "2026-06-23", location: "Pune Blood Bank", units: 1, component: "Whole Blood", status: "Pending Test", collectionType: "Whole Blood" }
];

const INITIAL_REQUESTS: BloodRequest[] = [
  {
    id: "r1",
    hospitalId: "u2",
    patientName: "Aarav Mehta",
    bloodGroup: "O+",
    component: "PRBC",
    units: 3,
    urgency: "Normal",
    requiredBy: "2026-06-20",
    status: "Completed",
    createdAt: "2026-06-19",
    reservedUnits: ["i2"]
  },
  {
    id: "r2",
    hospitalId: "u2",
    patientName: "Suhana Sen",
    bloodGroup: "O-",
    component: "PRBC",
    units: 2,
    urgency: "Urgent",
    status: "Submitted",
    requiredBy: "2026-06-25",
    createdAt: "2026-06-23"
  },
  {
    id: "r3",
    hospitalId: "u2",
    patientName: "Kabir Kapoor",
    bloodGroup: "B+",
    component: "RDP",
    units: 4,
    urgency: "Emergency",
    status: "Approved",
    requiredBy: "2026-06-24",
    createdAt: "2026-06-23",
    reservedUnits: ["i4"]
  }
];

// Helper to initialize local storage
function getStorageItem<T>(key: string, initial: T): T {
  if (typeof window === "undefined") return initial;
  const val = localStorage.getItem(key);
  if (!val) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(val) as T;
  } catch {
    return initial;
  }
}

function setStorageItem<T>(key: string, val: T) {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(val));
  }
}

// State Accessors
export const getCamps = (): Camp[] => getStorageItem("bdms_camps", INITIAL_CAMPS);
export const saveCamps = (camps: Camp[]) => setStorageItem("bdms_camps", camps);

export const getInventory = (): InventoryItem[] => getStorageItem("bdms_inventory", INITIAL_INVENTORY);
export const saveInventory = (inv: InventoryItem[]) => setStorageItem("bdms_inventory", inv);

export const getUsers = (): User[] => {
  const users = getStorageItem("bdms_users", INITIAL_USERS);
  // ponytail: ensure seeded mock accounts always exist with correct roles despite localStorage overrides
  INITIAL_USERS.forEach(seed => {
    const idx = users.findIndex(u => u.id === seed.id || u.phone === seed.phone || u.email === seed.email);
    if (idx === -1) {
      users.push(seed);
    } else if (users[idx].role !== seed.role) {
      users[idx].role = seed.role;
    }
  });
  return users;
};
export const saveUsers = (users: User[]) => setStorageItem("bdms_users", users);

export const getSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  const val = localStorage.getItem("bdms_session");
  if (!val) return null;
  try {
    return JSON.parse(val) as Session;
  } catch {
    return null;
  }
};
export const saveSession = (session: Session | null) => {
  if (typeof window !== "undefined") {
    if (session) {
      localStorage.setItem("bdms_session", JSON.stringify(session));
    } else {
      localStorage.removeItem("bdms_session");
    }
  }
};

// Seed stats dynamically
export const getStats = () => {
  const users = getUsers();
  const inv = getInventory();
  const donorsCount = users.filter(u => u.role === "donor").length;
  const totalUnits = inv.reduce((sum, item) => item.status === "Available" ? sum + item.units : sum, 0);
  return {
    total_donors: donorsCount + 1204, // Offset with historical base
    total_units: totalUnits + 450      // Offset with historical base
  };
};

// Search availability compatible groups
// Standard compatibility chart logic:
// O- can give to all. O+ can give to O+, A+, B+, AB+. A- can give to A-, A+, AB-, AB+. etc.
export const getCompatibleGroups = (requestedGroup: string): string[] => {
  const map: Record<string, string[]> = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["O-", "A-"],
    "A+": ["O-", "O+", "A-", "A+"],
    "B-": ["O-", "B-"],
    "B+": ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]
  };
  return map[requestedGroup] || [requestedGroup];
};

export const searchInventory = (group: string, city: string): InventoryItem[] => {
  const inv = getInventory();
  const compatible = getCompatibleGroups(group);
  const normalizedCity = city.trim().toLowerCase();

  return inv.filter(item => {
    const cityMatch = !normalizedCity || item.location.toLowerCase().includes(normalizedCity);
    const groupMatch = !group || compatible.includes(item.bloodGroup);
    return cityMatch && groupMatch;
  });
};

// Register for camp
export const registerForCamp = (campId: string): { success: boolean; error?: string; camp?: Camp } => {
  const camps = getCamps();
  const idx = camps.findIndex(c => c.id === campId);
  if (idx === -1) return { success: false, error: "Camp not found." };
  
  const camp = camps[idx];
  if (camp.registered >= camp.slots) {
    return { success: false, error: "Camp is fully booked." };
  }
  
  camp.registered += 1;
  camps[idx] = camp;
  saveCamps(camps);
  return { success: true, camp };
};

// Pre-signup store (temp form session)
export const savePreDonorData = (data: Partial<User>) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("bdms_pre_donor", JSON.stringify(data));
  }
};

export const getPreDonorData = (): Partial<User> | null => {
  if (typeof window === "undefined") return null;
  const val = localStorage.getItem("bdms_pre_donor");
  return val ? JSON.parse(val) : null;
};

export const clearPreDonorData = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("bdms_pre_donor");
  }
};

// Login verification
export const loginUser = (phoneOrEmail: string): { success: boolean; error?: string; user?: User } => {
  const users = getUsers();
  const normalized = phoneOrEmail.trim().toLowerCase();
  const user = users.find(u => u.phone === normalized || u.email?.toLowerCase() === normalized);

  if (!user) {
    return { success: false, error: "Identifier not found. Please register first." };
  }
  return { success: true, user };
};

// Phase 3 accessors & helpers
export const getAppointments = (): Appointment[] => getStorageItem("bdms_appointments", INITIAL_APPOINTMENTS);
export const saveAppointments = (apps: Appointment[]) => setStorageItem("bdms_appointments", apps);

export const getDonations = (): DonationRecord[] => getStorageItem("bdms_donations", INITIAL_DONATIONS);
export const saveDonations = (dons: DonationRecord[]) => setStorageItem("bdms_donations", dons);

export const checkEligibility = (lastDonationDateStr?: string, donorId?: string): { eligible: boolean; daysLeft: number; nextDate: string; reason?: string } => {
  const config = getSystemConfig();
  const gap = config.donationGapDays || 90;

  if (donorId) {
    const defs = getDeferrals();
    const activeDef = defs.find(d => d.donorId === donorId && (d.status === "Pending" || d.status === "Temporary Deferral" || d.status === "Permanent Deferral"));
    if (activeDef) {
      if (activeDef.status === "Permanent Deferral") {
        return {
          eligible: false,
          daysLeft: 99999,
          nextDate: "Never",
          reason: `Permanently Deferred: ${activeDef.reason}`
        };
      }
      if (activeDef.status === "Temporary Deferral" || activeDef.status === "Pending") {
        return {
          eligible: false,
          daysLeft: gap,
          nextDate: "Under Review",
          reason: `Temporarily Deferred / Pending Review: ${activeDef.reason}`
        };
      }
    }
  }

  if (!lastDonationDateStr) {
    return { eligible: true, daysLeft: 0, nextDate: "Immediately" };
  }
  
  const lastDate = new Date(lastDonationDateStr);
  const today = new Date();
  
  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  const nextDate = new Date(lastDate.getTime() + gap * 24 * 60 * 60 * 1000);
  const nextDateStr = nextDate.toISOString().split("T")[0];

  if (diffDays < gap) {
    return {
      eligible: false,
      daysLeft: gap - diffDays,
      nextDate: nextDateStr,
      reason: `NBTC Guidelines: Minimum ${gap}-day interval required between whole blood donations. (Donated ${diffDays} days ago).`
    };
  }
  return { eligible: true, daysLeft: 0, nextDate: nextDateStr };
};

export const bookAppointment = (data: Omit<Appointment, "id" | "status">): { success: boolean; error?: string; appointment?: Appointment } => {
  // Enforce eligibility before booking
  const users = getUsers();
  const user = users.find(u => u.id === data.donorId);
  if (user) {
    const el = checkEligibility(user.lastDonationDate);
    if (!el.eligible) {
      return { success: false, error: `Booking Blocked: ${el.reason}` };
    }
  }

  const apps = getAppointments();
  
  // Double-booking check
  const duplicate = apps.find(a => a.donorId === data.donorId && a.date === data.date && a.status === "Scheduled");
  if (duplicate) {
    return { success: false, error: "You already have a scheduled appointment on this date." };
  }

  const newApp: Appointment = {
    ...data,
    id: "a_" + Math.random().toString(36).substr(2, 9),
    status: "Scheduled"
  };

  saveAppointments([...apps, newApp]);

  // If booking at a camp, decrement camp slot capacity
  if (data.type === "camp") {
    registerForCamp(data.targetId);
  }

  return { success: true, appointment: newApp };
};

// Phase 4 accessors & helpers
export const getRequests = (): BloodRequest[] => getStorageItem("bdms_requests", INITIAL_REQUESTS);
export const saveRequests = (reqs: BloodRequest[]) => setStorageItem("bdms_requests", reqs);

export const createRequest = (data: Omit<BloodRequest, "id" | "status" | "createdAt" | "reservedUnits">): { success: boolean; request?: BloodRequest } => {
  const reqs = getRequests();
  const newReq: BloodRequest = {
    ...data,
    id: "req_" + Math.random().toString(36).substr(2, 9),
    status: "Submitted",
    createdAt: new Date().toISOString().split("T")[0]
  };
  saveRequests([...reqs, newReq]);
  return { success: true, request: newReq };
};

export const updateRequestStatus = (id: string, status: BloodRequest["status"]): { success: boolean; request?: BloodRequest } => {
  const reqs = getRequests();
  const idx = reqs.findIndex(r => r.id === id);
  if (idx === -1) return { success: false };
  
  const req = reqs[idx];
  req.status = status;
  reqs[idx] = req;
  saveRequests(reqs);
  return { success: true, request: req };
};

export const reserveInventoryUnits = (requestId: string, unitIds: string[]): { success: boolean; error?: string } => {
  const reqs = getRequests();
  const reqIdx = reqs.findIndex(r => r.id === requestId);
  if (reqIdx === -1) return { success: false, error: "Request not found." };

  const inventory = getInventory();
  const request = reqs[reqIdx];

  // Verify all unitIds exist and are available
  for (const uid of unitIds) {
    const invItem = inventory.find(i => i.id === uid);
    if (!invItem) return { success: false, error: `Inventory unit ${uid} not found.` };
    if (invItem.status !== "Available") return { success: false, error: `Inventory unit ${uid} is not available.` };
  }

  // Deduct/Reserve in inventory
  const updatedInventory = inventory.map(item => {
    if (unitIds.includes(item.id)) {
      // For demo, we decrease available units by 1 per selected row
      const newUnits = Math.max(0, item.units - 1);
      return {
        ...item,
        units: newUnits,
        status: newUnits === 0 ? ("Reserved" as const) : item.status
      };
    }
    return item;
  });

  saveInventory(updatedInventory);

  // Link reserved units in request
  request.reservedUnits = [...(request.reservedUnits || []), ...unitIds];
  reqs[reqIdx] = request;
  saveRequests(reqs);

  // Automatically log audit activity
  addAuditLog("hospital@test.com", "Reserved Blood Stock Units", `Allocated to Patient ${request.patientName}`);

  return { success: true };
};

// Phase 5 accessors & helpers
export const getLabTests = (): LabTest[] => getStorageItem("bdms_tests", []);
export const saveLabTests = (tests: LabTest[]) => setStorageItem("bdms_tests", tests);

export const checkInDonor = (appId: string): { success: boolean; error?: string } => {
  const apps = getAppointments();
  const idx = apps.findIndex(a => a.id === appId);
  if (idx === -1) return { success: false, error: "Appointment not found." };
  
  apps[idx].status = "Completed";
  saveAppointments(apps);
  return { success: true };
};

export const recordCheckinDonation = (data: { donorId: string; units: number; location: string; collectionType: string; notes?: string }): { success: boolean; donation?: DonationRecord } => {
  const dons = getDonations();
  const newDon: DonationRecord = {
    id: "don_" + Math.random().toString(36).substr(2, 9),
    donorId: data.donorId,
    date: new Date().toISOString().split("T")[0],
    location: data.location,
    units: data.units,
    component: "Whole Blood",
    status: "Pending Test",
    collectionType: data.collectionType,
    notes: data.notes
  };

  saveDonations([...dons, newDon]);

  // Update donor's last donation date in the users list
  const users = getUsers();
  const uIdx = users.findIndex(u => u.id === data.donorId);
  if (uIdx !== -1) {
    users[uIdx].lastDonationDate = newDon.date;
    saveUsers(users);
  }

  // Log activity
  addAuditLog("staff@test.com", "Recorded Donation Collection", `Donation ${newDon.id} (${data.units} unit)`);

  return { success: true, donation: newDon };
};

export const submitLabTest = (data: { donationId: string; hiv: "Positive" | "Negative"; hbv: "Positive" | "Negative"; hcv: "Positive" | "Negative"; remarks?: string }): { success: boolean; donation?: DonationRecord } => {
  const dons = getDonations();
  const dIdx = dons.findIndex(d => d.id === data.donationId);
  if (dIdx === -1) return { success: false };

  const donation = dons[dIdx];
  const isPositive = data.hiv === "Positive" || data.hbv === "Positive" || data.hcv === "Positive";

  // Create Lab Test record
  const tests = getLabTests();
  const newTest: LabTest = {
    id: "test_" + Math.random().toString(36).substr(2, 9),
    donationId: data.donationId,
    hiv: data.hiv,
    hbv: data.hbv,
    hcv: data.hcv,
    remarks: data.remarks,
    status: "Completed"
  };
  saveLabTests([...tests, newTest]);

  if (isPositive) {
    donation.status = "Rejected";
    // Also add to inventory as Quarantined for logs
    const inventory = getInventory();
    const users = getUsers();
    const donor = users.find(u => u.id === donation.donorId);
    
    const newInvItem: InventoryItem = {
      id: "inv_" + Math.random().toString(36).substr(2, 9),
      bloodGroup: donor?.bloodGroup || "O+",
      component: "Whole Blood",
      units: donation.units,
      location: donation.location,
      status: "Quarantined"
    };
    saveInventory([...inventory, newInvItem]);

    // Automatically trigger a medical officer deferral for positive TTI
    const defs = getDeferrals();
    const newDef: DonorDeferral = {
      id: "def_" + Math.random().toString(36).substr(2, 9),
      donorId: donation.donorId,
      name: donor?.name || "Unknown Donor",
      reason: `Screened Positive for marker(s): ${data.hiv === "Positive" ? "HIV " : ""}${data.hbv === "Positive" ? "HBV " : ""}${data.hcv === "Positive" ? "HCV " : ""}`,
      status: "Pending",
      date: new Date().toISOString().split("T")[0]
    };
    saveDeferrals([...defs, newDef]);

    addAuditLog("staff@test.com", "Submitted TTI Lab Results (POSITIVE)", `Donation ${data.donationId} Rejected & Quarantined`);
  } else {
    donation.status = "Completed";
    // Add to inventory as Available Whole Blood unit
    const inventory = getInventory();
    const users = getUsers();
    const donor = users.find(u => u.id === donation.donorId);
    
    const newInvItem: InventoryItem = {
      id: "inv_" + Math.random().toString(36).substr(2, 9),
      bloodGroup: donor?.bloodGroup || "O+",
      component: "Whole Blood",
      units: donation.units,
      location: donation.location,
      status: "Available"
    };
    saveInventory([...inventory, newInvItem]);

    addAuditLog("staff@test.com", "Submitted TTI Lab Results (NEGATIVE)", `Donation ${data.donationId} Cleared into Available Stock`);
  }

  dons[dIdx] = donation;
  saveDonations(dons);
  return { success: true, donation };
};

export const processComponentSeparation = (donationId: string, splits: { rbc: number; plasma: number; platelets: number }): { success: boolean; error?: string } => {
  const dons = getDonations();
  const dIdx = dons.findIndex(d => d.id === donationId);
  if (dIdx === -1) return { success: false, error: "Donation not found." };

  const donation = dons[dIdx];
  if (donation.status !== "Completed" || donation.component !== "Whole Blood") {
    return { success: false, error: "Only completed Whole Blood units can be separated." };
  }

  const users = getUsers();
  const donor = users.find(u => u.id === donation.donorId);
  const bloodGroup = donor?.bloodGroup || "O+";

  const inventory = getInventory();
  // Find the matching Whole Blood item in inventory for this location and blood group and remove it
  const invIdx = inventory.findIndex(item => item.bloodGroup === bloodGroup && item.component === "Whole Blood" && item.location === donation.location && item.status === "Available");
  if (invIdx === -1) {
    return { success: false, error: "Matching Whole Blood inventory item not found in stock." };
  }

  // Remove the Whole Blood unit
  inventory.splice(invIdx, 1);

  // Add separated components: PRBC (RBC), FFP (Plasma), RDP (Platelets)
  if (splits.rbc > 0) {
    inventory.push({
      id: "inv_" + Math.random().toString(36).substr(2, 9),
      bloodGroup,
      component: "PRBC",
      units: splits.rbc,
      location: donation.location,
      status: "Available"
    });
  }
  if (splits.plasma > 0) {
    inventory.push({
      id: "inv_" + Math.random().toString(36).substr(2, 9),
      bloodGroup,
      component: "FFP",
      units: splits.plasma,
      location: donation.location,
      status: "Available"
    });
  }
  if (splits.platelets > 0) {
    inventory.push({
      id: "inv_" + Math.random().toString(36).substr(2, 9),
      bloodGroup,
      component: "RDP",
      units: splits.platelets,
      location: donation.location,
      status: "Available"
    });
  }

  saveInventory(inventory);

  donation.status = "Processed";
  dons[dIdx] = donation;
  saveDonations(dons);

  addAuditLog("staff@test.com", "Processed Centrifugation Component split", `Separated Whole Blood Donation ${donationId} into PRBC, FFP, RDP`);

  return { success: true };
};

// Phase 6 accessors & seeds
const INITIAL_DEFERRALS: DonorDeferral[] = [
  { id: "def_1", donorId: "u1", name: "Rahul Sharma", reason: "Low Hemoglobin count (11.5 g/dL) detected during check-in", status: "Pending", date: "2026-06-23" }
];

const INITIAL_EVENTS: AdverseEvent[] = [
  { id: "ev_1", type: "Donor Reaction", severity: "Moderate", description: "Donor experienced mild dizziness and transient hypotension post-phlebotomy. Resolved with leg elevation.", relatedId: "d1", createdAt: "2026-02-15" }
];

export const getDeferrals = (): DonorDeferral[] => getStorageItem("bdms_deferrals", INITIAL_DEFERRALS);
export const saveDeferrals = (def: DonorDeferral[]) => setStorageItem("bdms_deferrals", def);

export const getAdverseEvents = (): AdverseEvent[] => getStorageItem("bdms_events", INITIAL_EVENTS);
export const saveAdverseEvents = (events: AdverseEvent[]) => setStorageItem("bdms_events", events);

export const addAdverseEvent = (data: Omit<AdverseEvent, "id" | "createdAt">): AdverseEvent => {
  const events = getAdverseEvents();
  const newEv: AdverseEvent = {
    ...data,
    id: "ev_" + Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString().split("T")[0]
  };
  saveAdverseEvents([...events, newEv]);
  return newEv;
};

export const updateDeferralStatus = (id: string, status: DonorDeferral["status"]): { success: boolean } => {
  const defs = getDeferrals();
  const idx = defs.findIndex(d => d.id === id);
  if (idx === -1) return { success: false };
  
  defs[idx].status = status;
  saveDeferrals(defs);

  // Log audit
  addAuditLog("medical@test.com", `Submitted donor deferral clinical disposition: ${status}`, `Donor ${defs[idx].donorId}`);

  return { success: true };
};

// Admin seeds & accessors
const INITIAL_CONFIG: SystemConfig = {
  minAge: 18,
  maxAge: 65,
  donationGapDays: 90
};

const INITIAL_LOGS: AuditLog[] = [
  { id: "log_1", timestamp: "2026-06-23 09:00 AM", userEmail: "staff@test.com", action: "Recorded Donation Collection", entity: "Donation don_1" },
  { id: "log_2", timestamp: "2026-06-23 09:30 AM", userEmail: "staff@test.com", action: "Submitted TTI Lab Results (NEGATIVE)", entity: "Donation don_2" }
];

export const getSystemConfig = (): SystemConfig => getStorageItem("bdms_config", INITIAL_CONFIG);
export const saveSystemConfig = (cfg: SystemConfig) => setStorageItem("bdms_config", cfg);

export const getAuditLogs = (): AuditLog[] => getStorageItem("bdms_audit_logs", INITIAL_LOGS);
export const saveAuditLogs = (logs: AuditLog[]) => setStorageItem("bdms_audit_logs", logs);

export const addAuditLog = (userEmail: string, action: string, entity: string) => {
  const logs = getAuditLogs();
  const newLog: AuditLog = {
    id: "log_" + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString().split("T")[0] + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    userEmail,
    action,
    entity
  };
  saveAuditLogs([newLog, ...logs]);
};

export const updateUserRoleAndStatus = (userId: string, role: User["role"], status: "Active" | "Suspended"): { success: boolean } => {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return { success: false };
  
  users[idx].role = role;
  users[idx].status = status;
  saveUsers(users);

  addAuditLog("admin@test.com", `Modified user status to ${status} and role to ${role}`, `User ${userId}`);

  return { success: true };
};



