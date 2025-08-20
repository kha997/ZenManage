import api from './api';

export interface SalesOpportunity {
  _id: string;
  title: string;
  description?: string;
  clientDetails: {
    companyName: string;
    contactPerson: string;
    email: string;
    phone?: string;
    address?: string;
  };
  potentialValue: number;
  currency: string;
  status: 'prospect' | 'qualified' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost' | 'on-hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  source: 'website' | 'referral' | 'cold-call' | 'email' | 'social-media' | 'trade-show' | 'other';
  expectedCloseDate?: string;
  actualCloseDate?: string;
  probability: number;
  assignedTo: {
    _id: string;
    name: string;
    email: string;
  };
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  notes?: string;
  tags: string[];
  attachments: string[];
  createdAt: string;
  updatedAt: string;
  formattedPotentialValue: string;
}

// Description: Get all sales opportunities
// Endpoint: GET /api/sales/opportunities
// Request: { status?: string, priority?: string, assignedTo?: string, minValue?: number, maxValue?: number }
// Response: { success: boolean, opportunities: Array<SalesOpportunity>, count: number }
export const getSalesOpportunities = async (filters?: {
  status?: string;
  priority?: string;
  assignedTo?: string;
  minValue?: number;
  maxValue?: number;
}) => {
  try {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    
    const response = await api.get(`/api/sales/opportunities?${params.toString()}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get sales opportunity by ID
// Endpoint: GET /api/sales/opportunities/:id
// Request: {}
// Response: { success: boolean, opportunity: SalesOpportunity }
export const getSalesOpportunityById = async (id: string) => {
  try {
    const response = await api.get(`/api/sales/opportunities/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Create new sales opportunity
// Endpoint: POST /api/sales/opportunities
// Request: { title: string, description?: string, clientDetails: object, potentialValue: number, currency?: string, status?: string, priority?: string, source?: string, expectedCloseDate?: string, assignedTo?: string, notes?: string, tags?: string[] }
// Response: { success: boolean, message: string, opportunity: SalesOpportunity }
export const createSalesOpportunity = async (opportunityData: {
  title: string;
  description?: string;
  clientDetails: {
    companyName: string;
    contactPerson: string;
    email: string;
    phone?: string;
    address?: string;
  };
  potentialValue: number;
  currency?: string;
  status?: string;
  priority?: string;
  source?: string;
  expectedCloseDate?: string;
  assignedTo?: string;
  notes?: string;
  tags?: string[];
}) => {
  try {
    const response = await api.post('/api/sales/opportunities', opportunityData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Update sales opportunity
// Endpoint: PUT /api/sales/opportunities/:id
// Request: { title?: string, description?: string, clientDetails?: object, potentialValue?: number, currency?: string, status?: string, priority?: string, source?: string, expectedCloseDate?: string, actualCloseDate?: string, probability?: number, assignedTo?: string, notes?: string, tags?: string[] }
// Response: { success: boolean, message: string, opportunity: SalesOpportunity }
export const updateSalesOpportunity = async (id: string, updateData: {
  title?: string;
  description?: string;
  clientDetails?: {
    companyName?: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  potentialValue?: number;
  currency?: string;
  status?: string;
  priority?: string;
  source?: string;
  expectedCloseDate?: string;
  actualCloseDate?: string;
  probability?: number;
  assignedTo?: string;
  notes?: string;
  tags?: string[];
}) => {
  try {
    const response = await api.put(`/api/sales/opportunities/${id}`, updateData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Delete sales opportunity
// Endpoint: DELETE /api/sales/opportunities/:id
// Request: {}
// Response: { success: boolean, message: string, opportunity: SalesOpportunity }
export const deleteSalesOpportunity = async (id: string) => {
  try {
    const response = await api.delete(`/api/sales/opportunities/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};

// Description: Get sales opportunity statistics
// Endpoint: GET /api/sales/opportunities/stats
// Request: {}
// Response: { success: boolean, stats: { overview: object, byStatus: Array<object> } }
export const getSalesOpportunityStats = async () => {
  try {
    const response = await api.get('/api/sales/opportunities/stats');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
};