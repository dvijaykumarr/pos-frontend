const STATUS_MESSAGES = {
  400: "Invalid request. Please check the form and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource was not found.",
  409: "This record already exists or conflicts with existing data.",
  500: "Something went wrong on the server. Please try again later.",
};

export const getErrorMessage = (error, fallback = "Request failed") => {
  const status = error?.response?.status;
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  if (status && STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  if (error?.message) return error.message;
  return fallback;
};
