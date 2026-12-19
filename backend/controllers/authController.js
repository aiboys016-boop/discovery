// Split into focused submodules under ./auth/ per ECC 800-line ceiling.
export {
  registerUser,
  registerPartner,
  verifyOtp,
  resendOtp,
} from './auth/authRegistration.js';
export {
  loginUser,
  refreshSession,
  logoutUser,
  getMe,
  googleAuth,
} from './auth/authSession.js';
export {
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  changePassword,
  sendEmailVerification,
  verifyEmail,
} from './auth/authPassword.js';
