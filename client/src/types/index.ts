export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled';
  type: 'design' | 'construction' | 'quality' | 'sales';
  startDate: string;
  endDate: string;
  createdBy: User | string;
  teamMembers: (User | string)[];
  createdAt: string;
  updatedAt: string;
  location?: string;
  budget?: number;
  client?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  projectId: Project | string;
  assignedTo: User | string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
  // Enhanced properties for filtering and display
  alertLevel?: 'green' | 'yellow' | 'red';
  daysDiff?: number;
  progress?: number;
  isOverdue?: boolean;
  isDueSoon?: boolean;
}

export interface Payment {
  _id: string;
  projectId: Project | string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue';
  description: string;
  conditions: string;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  _id: string;
  projectId: Project | string;
  name: string;
  description: string;
  dueDate: string;
  amount?: number;
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface File {
  _id: string;
  projectId: Project | string;
  name: string;
  description?: string;
  size: number;
  uploadedBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  userId: User | string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  authorId: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreference {
  _id: string;
  userId: User | string;
  dashboardLayout: 'grid' | 'list';
  taskFilters: {
    status: string[];
    priority: string[];
  };
  notifications: {
    email: boolean;
    push: boolean;
    taskReminders: boolean;
    projectUpdates: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ConstructionProject {
  _id: string;
  name: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled';
  budget?: number;
  client?: string;
  createdBy: User | string;
  teamMembers: (User | string)[];
  createdAt: string;
  updatedAt: string;
}

export interface QualityInspection {
  _id: string;
  projectId: Project | string;
  inspectionType: string;
  inspectionDate: string;
  inspector: User | string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'failed';
  checklist: {
    item: string;
    status: 'pass' | 'fail' | 'n/a';
    notes?: string;
  }[];
  overallResult: 'pass' | 'fail' | 'conditional';
  notes?: string;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface SalesOpportunity {
  _id: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  projectType: 'design' | 'construction' | 'quality' | 'mixed';
  estimatedValue: number;
  probability: number;
  expectedCloseDate: string;
  status: 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost';
  description: string;
  notes?: string;
  assignedTo: User | string;
  createdBy: User | string;
  createdAt: string;
  updatedAt: string;
}