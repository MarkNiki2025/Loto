export interface AccessTokenPayload {
    sub: string;
}
export interface JwtConfig {
    secret: string;
    accessTtlSeconds: number;
    refreshTtlDays: number;
    cookieSecure: boolean;
}
export declare const jwtConfig: () => JwtConfig;
