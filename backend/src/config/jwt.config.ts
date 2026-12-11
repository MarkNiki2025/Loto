const MIN_SECRET_LENGTH = 32;
const DEFAULT_ACCESS_TTL_SECONDS = 900;
const DEFAULT_REFRESH_TTL_DAYS = 30;

export interface AccessTokenPayload {
  sub: string;
}

export interface JwtConfig {
  secret: string;
  accessTtlSeconds: number;
  refreshTtlDays: number;
  cookieSecure: boolean;
}

export const jwtConfig = (): JwtConfig => {
  const secret = process.env.JWT_SECRET ?? '';

  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters long`);
  }

  return {
    secret,
    accessTtlSeconds: Number(process.env.JWT_ACCESS_TTL_SECONDS ?? DEFAULT_ACCESS_TTL_SECONDS),
    refreshTtlDays: Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? DEFAULT_REFRESH_TTL_DAYS),
    cookieSecure: process.env.COOKIE_SECURE === 'true',
  };
};
