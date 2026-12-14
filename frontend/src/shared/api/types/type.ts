export type ApiErrorDetail = {
  field: string;
  rule: string;
  params?: Record<string, unknown>;
};

export type AuthHandlers = {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
};

export type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};
