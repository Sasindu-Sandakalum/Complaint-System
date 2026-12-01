export type AccountRole = "User" | "Moderator" | "Authoritative" | "Administrator";

export type AuthenticatedAccount = {
    accountId: number;
    username: string;
    role: AccountRole;
};

export type AuthResponse = {
    status: boolean;
    message: string;
    account?: AuthenticatedAccount;
};
