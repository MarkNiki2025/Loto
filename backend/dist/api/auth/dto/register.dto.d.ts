export declare const REGISTRABLE_ROLES: readonly ["BIDDER", "SELLER"];
export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];
export declare class RegisterDto {
    email: string;
    username: string;
    password: string;
    role?: RegistrableRole;
}
