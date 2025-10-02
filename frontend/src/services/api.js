// services/api.js
import axios from "axios";

const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? '/api'  // Use proxy in development
  : process.env.REACT_APP_API_URL || "https://api.tudublin-grangegorman.kojable.com/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // Increased timeout for better reliability
  headers: {
    "Content-Type": "application/json",
  },
});

console.log("API_BASE_URL:", API_BASE_URL);
console.log("REACT_APP_API_URL:", process.env.REACT_APP_API_URL);

// Request interceptor for adding auth tokens and logging
api.interceptors.request.use(
  (config) => {
    // Log API calls in development
    if (process.env.NODE_ENV === "development") {
      console.log(
        `🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`,
        config.data
      );
    }

    // Add timestamp to prevent caching issues
    if (config.method === "get") {
      config.params = { ...config.params, _t: Date.now() };
    }

    return config;
  },
  (error) => {
    console.error("❌ API Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor for enhanced error handling and logging
api.interceptors.response.use(
  (response) => {
    // Log successful responses in development
    if (process.env.NODE_ENV === "development") {
      console.log(
        `✅ API Response: ${response.config.method?.toUpperCase()} ${
          response.config.url
        }`,
        response.data
      );
    }
    return response;
  },
  (error) => {
    // Enhanced error logging
    console.error("❌ API Error:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
    });

    // Handle network errors
    if (!error.response) {
      console.error("🌐 Network Error: Unable to reach server");
    }

    return Promise.reject(error);
  }
);

// Helper function to handle API responses consistently
const handleResponse = (response) => {
  if (response.data && response.data.success === false) {
    throw new Error(
      response.data.error || "API returned unsuccessful response"
    );
  }
  return response.data;
};

// Helper function to handle API errors consistently
const handleError = (error, defaultMessage) => {
  const errorMessage =
    error.response?.data?.error ||
    error.response?.data?.message ||
    error.message ||
    defaultMessage;

  console.error(`API Error: ${defaultMessage}`, errorMessage);
  throw new Error(errorMessage);
};

export const gameAPI = {
  // Start a new hunt
  startHunt: async () => {
    try {
      const response = await api.post("/start_hunt");
      return handleResponse(response);
    } catch (error) {
      handleError(error, "Failed to start hunt");
    }
  },

  // Get game state
  getGameState: async (sessionId) => {
    if (!sessionId) {
      throw new Error("Session ID is required");
    }

    try {
      const response = await api.get(`/game_state/${sessionId}`);
      const data = handleResponse(response);
      return data.game_state || data; // Handle different response formats
    } catch (error) {
      handleError(error, "Failed to get game state");
    }
  },

  // Handle game actions (arrival, puzzle answer, hint request, etc.)
  handleAction: async (sessionId, action, data = {}) => {
    if (!sessionId) {
      throw new Error("Session ID is required");
    }
    if (!action) {
      throw new Error("Action is required");
    }

    try {
      const payload = {
        session_id: sessionId,
        action,
        ...data,
      };

      const response = await api.post("/handle_action", payload);
      return handleResponse(response);
    } catch (error) {
      handleError(error, `Failed to handle action: ${action}`);
    }
  },

  // Upload selfie
  uploadSelfie: async (sessionId, imageFile) => {
    if (!sessionId) {
      throw new Error("Session ID is required");
    }
    if (!imageFile) {
      throw new Error("Image file is required");
    }

    try {
      const formData = new FormData();
      formData.append("selfie", imageFile);
      formData.append("session_id", sessionId);

      const response = await api.post("/upload_selfie", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return handleResponse(response);
    } catch (error) {
      handleError(error, "Failed to upload selfie");
    }
  },

  // Solana token transfer
  transferTokens: async (sessionId, amount, reason) => {
    if (!sessionId) {
      throw new Error("Session ID is required");
    }

    try {
      const response = await api.post("/transfer_tokens", {
        session_id: sessionId,
        amount: Number(amount),
        reason: reason || "Token transfer",
      });
      return handleResponse(response);
    } catch (error) {
      handleError(error, "Failed to transfer tokens");
    }
  },

  // Get location data - ENHANCED for map modal
  getLocations: async () => {
    try {
      const response = await api.get("/locations");
      const data = handleResponse(response); // handleResponse throws on { success: false }

      if (data && Array.isArray(data.locations)) {
        return data.locations;
      } else if (data && Array.isArray(data)) {
        // This handles cases where the backend might directly return an array
        console.warn(
          "API getLocations response data itself is an array, not data.locations. Using data directly."
        );
        return data;
      } else {
        console.warn(
          "API getLocations response did not contain a valid locations array. Data received:",
          data
        );
        return []; // Return empty array if structure is not as expected
      }
    } catch (error) {
      // handleError will log the error and re-throw it.
      // The calling function (e.g., in gameStore) should handle the thrown error.
      // To strictly follow the plan of *this function* returning an empty array on error:
      console.error(
        "Failed to get locations due to an error, returning empty array. Error:",
        error.message
      );
      // We call handleError for its logging, but don't use its re-thrown error here.
      // Instead, we ensure an empty array is returned.
      try {
        handleError(error, "Failed to get locations");
      } catch (e) {
        // Suppress the re-thrown error from handleError to return []
      }
      return [];
    }
  },

  // NEW: Health check to verify backend connectivity
  healthCheck: async () => {
    try {
      const response = await api.get("/health");
      return handleResponse(response);
    } catch (error) {
      console.warn("Health check failed:", error.message);
      return { success: false, status: "unhealthy", error: error.message };
    }
  },
};

// Export default api instance for direct axios usage if needed
export default api;

// Export configuration for debugging
export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: api.defaults.timeout,
};

// Utility function to check if backend is available
export const checkBackendAvailability = async () => {
  try {
    const health = await gameAPI.healthCheck();
    return health.success;
  } catch (error) {
    console.warn("Backend not available:", error.message);
    return false;
  }
};
