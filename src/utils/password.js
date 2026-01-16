/**
 * Password Hashing Utilities
 *
 * INTERVIEW TIP: NEVER store plain text passwords
 * Always use bcrypt/scrypt for password hashing
 */

const bcrypt = require("bcryptjs");
const config = require("../config/config");

/**
 * Hash Password
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(config.bcrypt.saltRounds);
  return await bcrypt.hash(password, salt);
};

/**
 * Compare Password
 * @param {string} password - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} - Match result
 */
const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

module.exports = {
  hashPassword,
  comparePassword,
};

/**
 * INTERVIEW QUESTIONS:
 *
 * Q: What is bcrypt and why use it?
 * A: Bcrypt is a password hashing function designed to be slow.
 *    It includes salt generation and is resistant to rainbow table
 *    and brute force attacks. The slowness is intentional - makes
 *    brute forcing expensive.
 *
 * Q: What is a salt in password hashing?
 * A: Random data added to password before hashing. Ensures two users
 *    with same password get different hashes. Prevents rainbow table attacks.
 *    Bcrypt generates unique salt for each password.
 *
 * Q: What are salt rounds / work factor?
 * A: Number of iterations for key derivation. Higher = slower but more secure.
 *    10 rounds = 2^10 iterations ≈ 100ms
 *    12 rounds = 2^12 iterations ≈ 250ms
 *    Recommended: 10-12 for production
 *
 * Q: bcrypt vs other hashing algorithms?
 * A: - MD5/SHA1: Fast, NOT suitable for passwords (designed for data integrity)
 *    - SHA256: Better but still too fast
 *    - bcrypt: Slow by design, built for passwords ✅
 *    - scrypt/argon2: More modern, memory-hard algorithms ✅
 *    - PBKDF2: Good alternative, used by many companies
 *
 * Q: Why not encrypt passwords instead of hashing?
 * A: Encryption is reversible (decrypt to get original password).
 *    Hashing is one-way - can't reverse to get original password.
 *    For passwords, we only need to verify, not retrieve.
 *
 * Q: How does bcrypt.compare work without storing the salt?
 * A: The hashed password contains the salt!
 *    Format: $2b$[rounds]$[salt][hash]
 *    bcrypt extracts salt from stored hash and uses it for comparison.
 *
 * Q: Should password validation happen before or after hashing?
 * A: BEFORE hashing. Validate complexity rules (length, characters)
 *    before the expensive hashing operation.
 *
 * Q: How to handle password reset securely?
 * A: 1. Generate random token (crypto.randomBytes)
 *    2. Hash token and store in DB with expiry
 *    3. Send unhashed token to user's email
 *    4. User submits token with new password
 *    5. Hash submitted token, match with DB, update password
 *    6. Delete/invalidate reset token
 */
