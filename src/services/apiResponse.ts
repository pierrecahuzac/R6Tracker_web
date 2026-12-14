/**
 * API Response Handler
 * Centralizes all API response parsing and error handling
 */

/**
 * Standard API Response Type from backend
 * All responses from the API follow this structure
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

/**
 * Parses API response and extracts data with type safety
 * @param response - Raw response from axios
 * @param defaultValue - Default value if data is missing
 * @returns Typed data or default value
 */
export const parseApiResponse = <T>(
  response: ApiResponse<T>,
  defaultValue?: T
): T => {
  if (!response.success) {
    throw new Error(response.message || "API error occurred");
  }

  return (response.data as T) ?? (defaultValue as T);
};

/**
 * Handles API errors with consistent formatting
 * @param error - Error object from axios or unknown error
 * @returns Formatted error message
 */
export const getErrorMessage = (error: unknown): string => {
  // Axios error with response
  if (
    error instanceof Error &&
    "response" in error &&
    error.response &&
    typeof error.response === "object"
  ) {
    const response = error.response as any;
    return response?.data?.message || response?.statusText || error.message;
  }

  // Axios error without response (network error)
  if (error instanceof Error && error.message) {
    return error.message;
  }

  // Fallback
  return "Une erreur est survenue";
};

/**
 * Type-safe data extraction with fallback
 * Handles both direct data and nested structures from backend
 * @param response - API response object
 * @param key - Optional key to extract nested data
 * @returns Extracted data or null
 */
export const extractData = <T>(
  response: any,
  key?: keyof typeof response
): T | null => {
  if (!response) return null;

  // If success is false, return null
  if (response.success === false) return null;

  // If key is specified, get nested value
  if (key && key in response) {
    return response[key] as T;
  }

  // Return data field
  return response.data as T;
};

/**
 * Validates if API response indicates success
 * @param response - API response object
 * @returns Boolean indicating success
 */
export const isApiSuccess = (response: any): response is ApiResponse => {
  return response && typeof response === "object" && response.success === true;
};

/**
 * Safely gets error message from API response
 * @param response - API response object
 * @returns Error message or generic message
 */
export const getApiErrorMessage = (response: any): string => {
  return response?.message || "Une erreur est survenue lors de la requête";
};
