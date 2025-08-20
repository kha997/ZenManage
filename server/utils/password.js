const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

/**
 * Hash a password using bcrypt
 * @param {string} password - The plain text password to hash
 * @returns {Promise<string>} - The hashed password
 */
const hashPassword = async (password) => {
  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return hashedPassword;
  } catch (error) {
    throw new Error(`Error hashing password: ${error.message}`);
  }
};

/**
 * Compare a plain text password with a hashed password
 * @param {string} password - The plain text password
 * @param {string} hashedPassword - The hashed password to compare against
 * @returns {Promise<boolean>} - True if passwords match, false otherwise
 */
const comparePassword = async (password, hashedPassword) => {
  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    throw new Error(`Error comparing password: ${error.message}`);
  }
};

/**
 * Validate if a string is a valid bcrypt hash
 * @param {string} hash - The string to validate
 * @returns {boolean} - True if valid hash, false otherwise
 */
const isPasswordHash = (hash) => {
  if (typeof hash !== 'string') return false;
  // bcrypt hashes start with $2a$, $2b$, $2x$, or $2y$ and are 60 characters long
  return /^\$2[abxy]\$\d+\$[A-Za-z0-9./]{53}$/.test(hash);
};

/**
 * Validate password strength
 * @param {string} password - The password to validate
 * @returns {boolean} - True if password meets requirements
 */
const validatePassword = (password) => {
  if (typeof password !== 'string') return false;
  // At least 6 characters long
  return password.length >= 6;
};

module.exports = {
  hashPassword,
  comparePassword,
  isPasswordHash,
  validatePassword
};