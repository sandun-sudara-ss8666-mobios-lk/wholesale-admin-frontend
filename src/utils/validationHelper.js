/**
 * Validation Helper
 *
 * Centralized utility for validating various form fields (email, phone, etc.).
 * New validation functions can be added here as needed.
 */

// Regular expressions for validation
export const EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]*[a-zA-Z0-9])?@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

/**
 * Validates whether the provided string is a valid email address.
 *
 * @param {string} email - The email address to validate.
 * @returns {boolean} - Returns true if the email is valid, false otherwise.
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return false;
  }
  return EMAIL_REGEX.test(email.trim());
};

/**
 * Alias for isValidEmail for convenience.
 */
export const validateEmail = isValidEmail;

// Future validation functions (e.g., isValidPhone, isValidPassword) can be added below:
// export const isValidPhone = (phone) => { ... };

const validationHelper = {
  EMAIL_REGEX,
  isValidEmail,
  validateEmail,
};

export default validationHelper;
