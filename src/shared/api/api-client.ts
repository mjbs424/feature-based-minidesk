import { client as generatedClient } from "./generated/client.gen";
import type { Client as GeneratedClient, RequestOptions, RequestResult } from "./generated/client";
import { normalizeApiError } from "./api-error";
import { API_BASE_URL } from "./api-config";

generatedClient.setConfig({
  ...(typeof window === "undefined" ? {} : { baseUrl: API_BASE_URL }),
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
