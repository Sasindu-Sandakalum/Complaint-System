import * as argon2 from "argon2";

export async function hashPassword(password: string): Promise<string> {
    
    const bufferedPassword = Buffer.from(password, "utf16le");
    const hashedPassword = await argon2.hash(bufferedPassword);
    return hashedPassword;
}

export async function verifyPassword(hashedPassword: string, password: string): Promise<boolean> {

    const bufferedPassword = Buffer.from(password, "utf16le");
    const isPasswordValid = await argon2.verify(hashedPassword, bufferedPassword);

    return isPasswordValid;
}