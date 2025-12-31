const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseURL: string;
  private token: string | null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('authToken');
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  setAuthToken(token: string) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  clearAuthToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const config: RequestInit = {
      ...options,
      headers: this.getHeaders(),
    };

    try {
      console.log('🌐 Making request to:', url);
      console.log('📤 Request body:', options.body);
      
      const response = await fetch(url, config);
      
      console.log('📥 Response status:', response.status);
      
      let data;
      try {
        data = await response.json();
        console.log('📦 Response data:', data);
      } catch (e) {
        console.error('Failed to parse JSON response');
        throw new Error('Invalid server response');
      }

      if (!response.ok) {
        const errorMessage = data.message || data.error || 'API request failed';
        console.error('❌ API Error:', errorMessage);
        throw new Error(errorMessage);
      }

      return data;
    } catch (error: any) {
      console.error('❌ Request failed:', error);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Cannot connect to server. Please check if backend is running.');
      }
      
      throw error;
    }
  }

  // Auth APIs
  async apiSignup(body: { username: string; password: string; name: string }) {
    return this.request('/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async apiSignin(body: { username: string; password: string }) {
    const res = await this.request<{ token: string }>('/signin', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    this.setAuthToken(res.token);
    return res;
  }

  // Workflow APIs
  async apiCreateWorkflow(body: any) {
    return this.request('/workflow', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async apiUpdateWorkflow(workflowId: string, body: any) {
    return this.request(`/workflow/${workflowId}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async apiGetWorkflow(workflowId: string) {
    return this.request(`/workflows/${workflowId}`);
  }

  async apiListWorkflows() {
    return this.request('/workflows');
  }

  // Credentials APIs
  async apiSaveCredentials(body: any) {
    return this.request('/credentials/', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async apiGetCredentials(userId: string) {
    return this.request(`/credentials/${userId}`);
  }

  // Execution APIs
  async apiGetWorkflowExecutions(workflowId: string) {
    return this.request(`/workflow/${workflowId}/executions`);
  }

  // Nodes API
  async apiGetNodes() {
    return this.request('/nodes/');
  }
}

export const api = new ApiClient();
