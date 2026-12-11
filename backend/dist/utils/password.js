import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
export const hashPassword = async (password) => {
    const salt = randomBytes(SALT_LENGTH);
    const key = await scryptAsync(password, salt, KEY_LENGTH);
    return `${salt.toString('base64')}:${key.toString('base64')}`;
};
export const verifyPassword = async (password, storedHash) => {
    const [saltBase64, keyBase64] = storedHash.split(':');
    if (!saltBase64 || !keyBase64) {
        return false;
    }
    const expectedKey = Buffer.from(keyBase64, 'base64');
    const actualKey = await scryptAsync(password, Buffer.from(saltBase64, 'base64'), expectedKey.length);
    return timingSafeEqual(actualKey, expectedKey);
};
//# sourceMappingURL=password.js.map