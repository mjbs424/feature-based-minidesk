import { client as generatedClient } from "./generated/client.gen";
import type { Client as GeneratedClient, RequestOptions, RequestResult } from "./generated/client";
import { normalizeApiError } from "./api-error";

const apiBaseUrl =
  typeof window === "undefined"
    ? undefined
    : import.meta.env.VITE_API_BASE_URL || window.location.origin;

generatedClient.setConfig({
  ...(apiBaseUrl ? { baseUrl: apiBaseUrl } : {}),
  responseStyle: "data",
  throwOnError: true,
});
generatedClient.interceptors.error.use((error, response) => normalizeApiError(error, response));

type DataMethod = <TData = unknown, TError = unknown>(
  options: Omit<RequestOptions<TData, "data", true>, "method">,
) => RequestResult<TData, TError, true, "data">;

type DataClient = Omit<GeneratedClient, "get" | "post" | "put" | "patch" | "delete"> & {
  get: DataMethod;
  post: DataMethod;
  put: DataMethod;
  patch: DataMethod;
  delete: DataMethod;
};

export const client = generatedClient as DataClient;
