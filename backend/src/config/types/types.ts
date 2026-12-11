export interface AccessTokenPayload {
  sub: string;
}

export interface JwtConfig {
  secret: string;
  accessTtlSeconds: number;
  refreshTtlDays: number;
  cookieSecure: boolean;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
}

export interface SwaggerConfig {
  enabled: boolean;
  path: string;
}
