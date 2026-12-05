export const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "/api/minidesk/v1";
export const API_BASE_PATH = new URL(API_BASE_URL, "http://minidesk.local").pathname;
