
import { hashPassword, verifyPassword } from "./utils/password.ts";

const password = "ExamplePassword123";

// Test 01 - Hash generation
const hashedPassword = await hashPassword(password);

console.log(
    "Hash generated:",
    hashedPassword.startsWith("$argon2id$")
);

// Test 02 - Correct password
const correctPassword = await verifyPassword(hashedPassword, password);

console.log("Correct password:", correctPassword);

// Test 03 - Incorrect password
const incorrectPassword = await verifyPassword(
    hashedPassword,
    "IncorrectPassword123"
);

console.log("Incorrect password:", incorrectPassword);

// Test 04 - Automatic salt generation
const secondHash = await hashPassword(password);

console.log("Different hashes:", hashedPassword !== secondHash);

// Test 05 - Maximum password length
const longPassword = "a".repeat(128);

const longPasswordHash = await hashPassword(longPassword);

console.log(
    "128-unit password:",
    await verifyPassword(longPasswordHash, longPassword)
);

// Test 06 - Unicode password
const unicodePassword = "😀".repeat(8);

const unicodePasswordHash = await hashPassword(unicodePassword);

console.log(
    "Unicode password:",
    await verifyPassword(unicodePasswordHash, unicodePassword)
);
