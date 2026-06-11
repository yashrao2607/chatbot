import axios from 'axios';
import type { AxiosResponse } from 'axios';
import { MOCK_USERS, MOCK_PORTFOLIO, FD_PRODUCTS } from './mockData';
import type { UserHolding, MockUser } from './mockData';

export const getApiMode = (): 'mock' | 'live' => {
  const mode = localStorage.getItem('blostem_api_mode');
  return mode === 'live' ? 'live' : 'mock';
};

export const setApiMode = (mode: 'mock' | 'live') => {
  localStorage.setItem('blostem_api_mode', mode);
  window.location.reload();
};

export const isLiveBackend = () => getApiMode() === 'live';

// Create a custom Axios instance
const apiClient = axios.create({
  baseURL: isLiveBackend() ? 'http://localhost:8000/v3' : 'https://api.blostem-fd.com/v3',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// In-memory token storage simulation
let accessToken: string | null = localStorage.getItem('access_token');
let refreshToken: string | null = localStorage.getItem('refresh_token');

export const setTokens = (access: string | null, refresh: string | null) => {
  accessToken = access;
  refreshToken = refresh;
  if (access) {
    localStorage.setItem('access_token', access);
  } else {
    localStorage.removeItem('access_token');
  }
  if (refresh) {
    localStorage.setItem('refresh_token', refresh);
  } else {
    localStorage.removeItem('refresh_token');
  }
};

// Request Interceptor: Attach Auth Token
apiClient.interceptors.request.use(
  (config) => {
    if (accessToken && config.headers) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to simulate network latency
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to safely parse request data (handles both stringified and plain object formats)
const getRequestData = (data: any) => {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
};

// Custom mock adapter that intercepts Axios requests and returns high-fidelity simulated responses
apiClient.interceptors.request.use(async (config) => {
  // If in live backend mode, bypass the mock adapter entirely
  if (isLiveBackend()) {
    const sessionId = localStorage.getItem('blostem_session_id') || `sess_${Date.now()}`;
    if (!localStorage.getItem('blostem_session_id')) {
      localStorage.setItem('blostem_session_id', sessionId);
    }
    if (config.headers) {
      config.headers['x-session-id'] = sessionId;
    }
    return config;
  }

  // Simulate 300ms network latency
  await delay(300);

  const url = config.url || '';
  const headers = config.headers || {};
  const authHeader = headers['Authorization'] as string;
  const token = authHeader?.split(' ')[1];

  let responseData: any = null;
  let status = 200;

  // Authentication Guard Check for Protected Endpoints
  const isProtectedRoute = 
    !url.includes('/auth/login') && 
    !url.includes('/auth/register') && 
    !url.includes('/rates') && 
    !url.includes('/fd/search') && 
    !url.includes('/fd/details/') && 
    !url.includes('/fd/compare') && 
    !url.includes('/faqs') &&
    !url.includes('/kyc/');
  let currentUser: MockUser | null = null;

  if (isProtectedRoute) {
    const activeToken = token || accessToken;
    if (!activeToken) {
      return Promise.reject({
        response: { status: 401, data: { message: 'Unauthorized: Access token missing' } },
      });
    }
    // Verify token matches a user (we simulate token format: "token_[userId]")
    const userId = activeToken.replace('token_', '');
    currentUser = MOCK_USERS.find((u) => u.id === userId) || null;
    if (!currentUser) {
      return Promise.reject({
        response: { status: 401, data: { message: 'Unauthorized: Session expired or invalid token' } },
      });
    }
  }

  try {
    // ----------------------------------------------------
    // AUTHENTICATION ROUTES
    // ----------------------------------------------------
    if (url.includes('/auth/login')) {
      const { mobile, pan } = getRequestData(config.data);
      const user = MOCK_USERS.find(
        (u) => u.mobile === mobile && u.pan.toUpperCase() === pan?.toUpperCase()
      );

      if (user) {
        responseData = {
          success: true,
          user,
          accessToken: `token_${user.id}`,
          refreshToken: `refresh_${user.id}`,
        };
      } else {
        // If user is not found, simulate chatbot onboarding flow requirement by prompting registration
        status = 404;
        responseData = {
          success: false,
          code: 'USER_NOT_FOUND',
          message: 'User details not found. Initiating guest registration.',
        };
      }
    } 
    
    else if (url.includes('/auth/register')) {
      const { name, pan, mobile, dob, email } = getRequestData(config.data);
      
      // Check if user already exists
      const existingUser = MOCK_USERS.find(u => u.pan.toUpperCase() === pan.toUpperCase() || u.mobile === mobile);
      if (existingUser) {
        responseData = {
          success: true,
          user: existingUser,
          accessToken: `token_${existingUser.id}`,
          refreshToken: `refresh_${existingUser.id}`,
        };
      } else {
        // Create new mock user
        const newUser: MockUser = {
          id: `user_${Date.now()}`,
          name: name.toUpperCase(),
          pan: pan.toUpperCase(),
          mobile,
          dob,
          email,
          accountNo: `4090100${Math.floor(1000000 + Math.random() * 9000000)}`,
          ifsc: "SBIN0000123"
        };
        MOCK_USERS.push(newUser);
        // Create an empty portfolio for them
        MOCK_PORTFOLIO[newUser.id] = [];
        
        responseData = {
          success: true,
          user: newUser,
          accessToken: `token_${newUser.id}`,
          refreshToken: `refresh_${newUser.id}`,
        };
      }
    }

    else if (url.includes('/auth/refresh')) {
      const { refresh } = getRequestData(config.data);
      if (refresh && refresh.startsWith('refresh_')) {
        const userId = refresh.replace('refresh_', '');
        responseData = {
          accessToken: `token_${userId}`,
          refreshToken: refresh,
        };
      } else {
        status = 400;
        responseData = { message: 'Invalid refresh token' };
      }
    }

    // ----------------------------------------------------
    // USER & PORTFOLIO ROUTES (PROTECTED)
    // ----------------------------------------------------
    else if (url.includes('/user/profile')) {
      responseData = { success: true, user: currentUser };
    }

    else if (url.includes('/portfolio/holdings')) {
      const holdings = JSON.parse(JSON.stringify(MOCK_PORTFOLIO[currentUser!.id] || []));
      responseData = { success: true, holdings };
    }

    else if (url.includes('/portfolio/book')) {
      const { bankId, amount, tenureDays, payoutType, roi } = getRequestData(config.data);
      const bank = FD_PRODUCTS.find((p) => p.id === bankId);
      
      const newFD: UserHolding = {
        id: `fd_${Date.now()}`,
        fdNumber: `FD-${bankId.substring(0, 3).toUpperCase()}-${Math.floor(1000000 + Math.random() * 9000000)}`,
        bankId,
        bankName: bank?.name || bankId,
        amount: Number(amount),
        roi: Number(roi),
        startDate: new Date().toISOString().split('T')[0],
        maturityDate: new Date(Date.now() + tenureDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'ACTIVE',
        payoutType: payoutType,
        tenureMonths: Math.round(tenureDays / 30),
        interestEarned: Math.round(Number(amount) * (Number(roi) / 100) * (tenureDays / 365)),
        maturityAmount: Math.round(Number(amount) + (Number(amount) * (Number(roi) / 100) * (tenureDays / 365)))
      };

      MOCK_PORTFOLIO[currentUser!.id] = [...(MOCK_PORTFOLIO[currentUser!.id] || []), newFD];

      responseData = { success: true, holding: newFD };
    }

    // ----------------------------------------------------
    // DISCOVERY & GENERAL ROUTES
    // ----------------------------------------------------
    else if (url.includes('/fd/search') || url.includes('/rates')) {
      responseData = { success: true, products: FD_PRODUCTS };
    }
    
    else if (url.includes('/fd/details/')) {
      const parts = url.split('?')[0].split('/');
      const id = parts[parts.length - 1];
      const product = FD_PRODUCTS.find((p) => p.id === id);
      if (product) {
        responseData = { success: true, product };
      } else {
        status = 404;
        responseData = { success: false, message: 'Fixed deposit product not found' };
      }
    }
    
    else if (url.includes('/fd/compare')) {
      const params = new URLSearchParams(url.split('?')[1] || '');
      const idsParam = params.get('ids') || '';
      const idList = idsParam.split(',').map(i => i.trim()).filter(Boolean);
      const items = FD_PRODUCTS.filter(p => idList.includes(p.id));
      responseData = { success: true, items };
    }


    else if (url.includes('/kyc/verify-pan')) {
      const { panNumber } = getRequestData(config.data);
      // Simulate validation
      if (panNumber && panNumber.length >= 1) {
        responseData = {
          success: true,
          verified: true,
          nameOnPan: currentUser?.name || "TESTING USER",
          panType: "individual",
          kycStep: "pan_verified"
        };
      } else {
        status = 400;
        responseData = { success: false, message: "Invalid PAN details format." };
      }
    }

    else if (url.includes('/kyc/initiate-aadhaar-otp')) {
      responseData = {
        success: true,
        requestId: `req_${Math.random().toString(36).substring(7)}`,
        message: "OTP sent to registered mobile linked with Aadhaar."
      };
    }

    else if (url.includes('/kyc/verify-aadhaar-otp')) {
      responseData = {
        success: true,
        verified: true,
        kycStep: "aadhaar_ekyc_verified"
      };
    }

    // Fallback response for unhandled requests
    else {
      status = 404;
      responseData = { message: `Route ${url} not found` };
    }

    // Short-circuit Axios request with simulated response
    if (status >= 200 && status < 300) {
      // Create a mock adapter-resolved response
      const mockResponse: AxiosResponse = {
        data: responseData,
        status,
        statusText: 'OK',
        headers: {},
        config,
      };
      // Use a custom adapter to resolve without hitting the network
      config.adapter = () => Promise.resolve(mockResponse);
      return config;
    } else {
      // For error responses, preserve the full error shape so callers
      // can check error.response.status and error.response.data
      const errorObj: any = new Error(responseData?.message || 'Request failed');
      errorObj.response = { status, data: responseData };
      errorObj.code = responseData?.code;
      errorObj.isAxiosError = true;
      errorObj.config = config;
      return Promise.reject(errorObj);
    }
  } catch (error) {
    return Promise.reject(error);
  }
});

// Response Interceptor: Handle token refresh and error normalization
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {

    const originalRequest = error.config;

    // Simulate standard 401 token refresh logic
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const response = await axios.post('https://api.blostem-fd.com/v3/auth/refresh', {
          refresh: refreshToken,
        });
        if (response.data.accessToken) {
          setTokens(response.data.accessToken, response.data.refreshToken);
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${response.data.accessToken}`;
          originalRequest.headers['Authorization'] = `Bearer ${response.data.accessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Clear auth tokens on refresh failure
        setTokens(null, null);
        window.location.href = '/session-expired';
        return Promise.reject(refreshError);
      }
    }

    // Preserve error shape for callers to inspect error.response?.status
    return Promise.reject(error);
  }
);

export default apiClient;
