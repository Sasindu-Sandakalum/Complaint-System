export type AccountRole = "User" | "Moderator" | "Authoritative" | "Administrator";

export type AuthenticatedAccount = {
    accountId: number;
    role: AccountRole;
};

export type AuthResponse = {
    status: boolean;
    message: string;
    account?: AuthenticatedAccount;
};