import axios from 'axios';
import type { 
  User,
  ProblemDetails, 
  Category, 
  Hint,
  Circuit,
  SimulationResult,
  VerificationResult,
  ProblemFilters 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth APIs
export const authApi = {
  signUp: async (data: { email: string; username: string; full_name: string; password: string }): Promise<User> => {
    const response = await api.post('/auth/signup', data);
    return response.data;
  },
  
  signIn: async (data: { email: string; password: string }): Promise<User> => {
    const response = await api.post('/auth/signin', data);
    return response.data;
  },
  
  upgradeToPremium: async (email: string, paymentData: any) => {
    const response = await api.post(`/auth/upgrade-to-premium?user_email=${encodeURIComponent(email)}`, paymentData);
    return response.data;
  },
  
  getCurrentUser: async (email: string): Promise<User> => {
    const response = await api.get(`/auth/me?user_email=${encodeURIComponent(email)}`);
    return response.data;
  },
};

// Subscription & Payment APIs
export const subscriptionApi = {
  getMerchantConfig: async () => {
    const response = await api.get('/subscription/merchant-config');
    return response.data;
  },
  
  processPayment: async (data: {
    user_email: string;
    payment_method: string;
    amount?: number;
    currency?: string;
    card_number?: string;
    card_name?: string;
    card_expiry?: string;
    card_cvv?: string;
    upi_id?: string;
    upi_utr_ref?: string;
    bank_name?: string;
    bank_reference?: string;
  }) => {
    const response = await api.post('/subscription/process-payment', data);
    return response.data;
  },
  
  getTransactions: async (email: string) => {
    const response = await api.get(`/subscription/transactions?user_email=${encodeURIComponent(email)}`);
    return response.data;
  },
  
  getPlans: async () => {
    const response = await api.get('/subscription/plans');
    return response.data;
  },
};

// Problem APIs
export const problemsApi = {
  list: async (filters?: ProblemFilters) => {
    const response = await api.get('/problems/', { params: filters });
    return response.data;
  },
  
  get: async (problemId: string, subscriptionStatus?: string): Promise<ProblemDetails> => {
    const params = subscriptionStatus ? { user_subscription_status: subscriptionStatus } : {};
    const response = await api.get(`/problems/${problemId}`, { params });
    return response.data;
  },
  
  getHints: async (problemId: string, maxLevel?: number): Promise<Hint[]> => {
    const response = await api.get(`/problems/${problemId}/hints`, {
      params: maxLevel ? { max_level: maxLevel } : {},
    });
    return response.data;
  },
};

// Category APIs
export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    const response = await api.get('/problems/categories/');
    return response.data;
  },
};

// Circuit APIs
export const circuitsApi = {
  validate: async (circuit: Circuit) => {
    const response = await api.post('/circuits/validate', { circuit });
    return response.data;
  },
  
  simulate: async (
    circuit: Circuit,
    shots: number = 1024,
    seed?: number,
    useStatevector: boolean = false
  ): Promise<SimulationResult> => {
    const response = await api.post('/circuits/simulate', {
      circuit,
      shots,
      seed,
      use_statevector: useStatevector,
    });
    return response.data;
  },
  
  verify: async (
    problemId: string,
    simulationResults: SimulationResult,
    circuit: Circuit,
    physicalParameters?: Record<string, number>
  ): Promise<VerificationResult> => {
    const response = await api.post('/circuits/verify', {
      problem_id: problemId,
      simulation_results: simulationResults,
      circuit,
      physical_parameters: physicalParameters,
    });
    return response.data;
  },
};

// Health check
export const healthApi = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
