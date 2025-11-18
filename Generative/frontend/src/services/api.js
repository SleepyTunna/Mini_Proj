import axios from 'axios';
import axiosRetry from 'axios-retry';

// Token management with enhanced security
const TOKEN_KEY = 'career_analyzer_token';
const TOKEN_EXPIRY_KEY = 'career_analyzer_token_expiry';

export const tokenManager = {
  setToken: (token, expiresIn = null) => {
    localStorage.setItem(TOKEN_KEY, token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Store expiry time if provided
    if (expiresIn) {
      const expiryTime = Date.now() + (expiresIn * 1000);
      localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
    }
  },
  
  getToken: () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
    
    // Check if token is expired
    if (token && expiry && Date.now() > parseInt(expiry)) {
      tokenManager.removeToken();
      return null;
    }
    
    return token;
  },
  
  removeToken: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
    delete api.defaults.headers.common['Authorization'];
  },
  
  isTokenExpired: () => {
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiry) return true;
    return Date.now() > parseInt(expiry);
  },
  
  initializeToken: () => {
    const token = tokenManager.getToken();
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }
};

// Initialize token on import
tokenManager.initializeToken();

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8003',
  timeout: 60000, // 60 seconds timeout for AI requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Configure retry logic with exponential backoff
axiosRetry(api, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    // Retry on network errors or 5xx errors
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response && error.response.status >= 500)
    );
  },
  onRetry: (retryCount, error, requestConfig) => {
    console.log(`Retry attempt ${retryCount} for ${requestConfig.url}`);
  },
});

// Request interceptor for logging and token refresh
api.interceptors.request.use(
  (config) => {
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    // Ensure token is fresh
    const token = tokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 Unauthorized - token might be expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Remove expired token
      tokenManager.removeToken();
      
      // Redirect to login or show error
      if (window.location.pathname !== '/login') {
        console.warn('Session expired. Please login again.');
        // Optionally redirect to login
        // window.location.href = '/login';
      }
    }
    
    // Enhanced error handling
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const message = error.response.data?.detail || 
                     error.response.data?.message || 
                     `Server error (${status})`;
      
      console.error(`Server Error (${status}):`, message);
      
      // Provide user-friendly error messages
      let userMessage = message;
      if (status === 400) {
        userMessage = 'Invalid request. Please check your input.';
      } else if (status === 401) {
        userMessage = 'Authentication failed. Please login again.';
      } else if (status === 403) {
        userMessage = 'You do not have permission to perform this action.';
      } else if (status === 404) {
        userMessage = 'Resource not found.';
      } else if (status >= 500) {
        userMessage = 'Server error. Please try again later.';
      }
      
      const enhancedError = new Error(userMessage);
      enhancedError.status = status;
      enhancedError.originalMessage = message;
      throw enhancedError;
      
    } else if (error.request) {
      // Request was made but no response received
      console.error('Network Error: No response received', error.request);
      const networkError = new Error('Network Error: Unable to connect to server. Please check your internet connection and ensure the backend is running.');
      networkError.isNetworkError = true;
      throw networkError;
    } else {
      // Something else happened
      console.error('Request Error:', error.message);
      throw new Error(`Request Error: ${error.message}`);
    }
  }
);

// Request cancellation support
const cancelTokenSource = axios.CancelToken.source();

// API functions with enhanced error handling and cancellation
export const careerAPI = {
  // Cancel all pending requests
  cancelAllRequests: () => {
    cancelTokenSource.cancel('Request cancelled by user');
  },
  
  // Analyze career paths
  analyzeCareer: async (skills, expertise, signal = null) => {
    try {
      const requestData = { skills, expertise };
      console.log('Sending request to /analyze:', requestData);
      
      const config = {
        cancelToken: signal || cancelTokenSource.token,
        timeout: 120000, // 2 minutes for AI analysis
      };
      
      const response = await api.post('/analyze', requestData, config);
      
      if (!response.data) {
        throw new Error('Empty response from server');
      }
      
      console.log('Received response from /analyze:', response.data);
      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log('Request cancelled:', error.message);
        throw new Error('Request was cancelled');
      }
      
      console.error('analyzeCareer error details:', {
        message: error.message,
        status: error.status,
        isNetworkError: error.isNetworkError,
        response: error.response,
      });
      throw error;
    }
  },

  // Health check with timeout
  healthCheck: async (timeout = 5000) => {
    try {
      const response = await api.get('/health', { timeout });
      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) {
        throw new Error('Health check was cancelled');
      }
      console.error('Health check error:', error);
      throw error;
    }
  },

  // Generate mock test with progress tracking
  generateMockTest: async (skills, expertise, topic = null, userId = null, signal = null) => {
    try {
      const requestData = {
        skills,
        expertise,
      };
      
      if (topic) {
        requestData.topic = topic;
      }
      
      const config = {
        params: userId ? { user_id: userId } : {},
        cancelToken: signal || cancelTokenSource.token,
        timeout: 90000, // 90 seconds for test generation
      };
      
      const response = await api.post('/mock-test', requestData, config);
      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) {
        throw new Error('Mock test generation was cancelled');
      }
      console.error('Mock test generation error:', error);
      throw error;
    }
  },

  // Authentication endpoints
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  getMe: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Get user error:', error);
      throw error;
    }
  },

  updateMe: async (userData) => {
    try {
      const response = await api.put('/auth/me', userData);
      return response.data;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  // Chat endpoints with streaming support preparation
  chat: async (message, signal = null) => {
    try {
      const config = {
        cancelToken: signal || cancelTokenSource.token,
        timeout: 60000, // 60 seconds for chat
      };
      
      const response = await api.post('/chat/', { message }, config);
      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) {
        throw new Error('Chat request was cancelled');
      }
      console.error('Chat error:', error);
      throw error;
    }
  },

  updateSkillsViaChat: async (message) => {
    try {
      const response = await api.post('/chat/update-skills', { message });
      return response.data;
    } catch (error) {
      console.error('Chat update skills error:', error);
      throw error;
    }
  },

  // Skills endpoints
  updateSkills: async (userId, message) => {
    try {
      const response = await api.post('/update-skills', {
        user_id: userId,
        message: message
      });
      return response.data;
    } catch (error) {
      console.error('Update skills error:', error);
      throw error;
    }
  },

 // Enhanced AI endpoints
  suggestSkills: async (query, maxSuggestions = 8) => {
    try {
      const response = await api.post('/ai/suggest-skills', {
        query,
        max_suggestions: maxSuggestions
      });
      return response.data;
    } catch (error) {
      console.error('Skill suggestion error:', error);
      throw error;
    }
  },

  enhanceAnalysisWithAI: async (skills, expertise, preferences = {}) => {
    try {
      const response = await api.post('/ai/enhance-analysis', {
        skills,
        expertise,
        preferences
      });
      return response.data;
    } catch (error) {
      console.error('Enhanced analysis error:', error);
      throw error;
    }
  },

  getSupportedTechnologies: async () => {
    try {
      const response = await api.get('/ai/supported-technologies');
      return response.data;
    } catch (error) {
      console.error('Supported technologies error:', error);
      throw error;
    }
  },

  // Root endpoint
  getRoot: async () => {
    try {
      const response = await api.get('/');
      return response.data;
    } catch (error) {
      console.error('Root endpoint error:', error);
      throw error;
    }
  },
};

// Export the analyzeCareer function directly for convenience
export const analyzeCareer = async (skills, expertise) => {
  try {
    const response = await api.post('/analyze', {
      skills,
      expertise,
    });
    return response.data;
  } catch (error) {
    console.error('Career analysis error:', error);
    throw error;
  }
};

// Export the generateMockTest function directly for convenience
export const generateMockTest = async (skills, expertise, topic = null, userId = null) => {
  try {
    const requestData = {
      skills,
      expertise,
    };
    
    if (topic) {
      requestData.topic = topic;
    }
    
    const response = await api.post('/mock-test', requestData, {
      params: userId ? { user_id: userId } : {},
    });
    return response.data;
  } catch (error) {
    console.error('Mock test generation error:', error);
    throw error;
  }
};

export default api;