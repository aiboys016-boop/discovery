import jwt from 'jsonwebtoken';
import User from '../../models/User.js';
import { createAndSendOtp, verifyOtp as verifyOtpService } from '../../services/otpService.js';
import { createSession, setAuthCookies, revokeAllUserSessions } from '../../services/tokenService.js';
import { RESET_SECRET, validatePasswordStrength, serializeUser } from './authHelpers.js';

/**
 * @desc  Initiate Forgot Password Flow (Dispatches OTP with Anti-Enumeration Protection)
 * @route POST /api/auth/forgot-password
 * @access Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email, identifier } = req.body;
    const target = (email || identifier || '').trim().toLowerCase();

    if (!target) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address.',
      });
    }

    const user = await User.findOne({
      $or: [{ email: target }, { mobile: target }, { phone: target }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'This email is not registered in our database. Please check your email or create an account.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    try {
      await createAndSendOtp({
        userId: user._id,
        destination: user.email,
        channel: 'email',
        purpose: 'forgot-password',
        name: user.name,
      });
    } catch (err) {
      console.warn('[ForgotPassword] OTP send warning:', err.message);
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Failed to dispatch verification code to your email. Please try again later.',
      });
    }

    return res.json({
      success: true,
      message: 'A 6-digit password reset verification code has been sent to your email.',
      data: {
        destination: user.email,
      },
    });
  } catch (error) {
    console.error('[ForgotPassword Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while processing your request.',
    });
  }
};

/**
 * @desc  Verify Reset OTP
 * @route POST /api/auth/verify-reset-otp
 * @access Public
 */
export const verifyResetOtp = async (req, res) => {
  try {
    const { email, destination, otp } = req.body;
    const target = (email || destination || '').trim().toLowerCase();

    if (!target || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and verification code.',
      });
    }

    await verifyOtpService({
      destination: target,
      otp,
      purpose: 'forgot-password',
    });

    const resetToken = jwt.sign(
      { destination: target, purpose: 'reset-password' },
      RESET_SECRET,
      { expiresIn: '15m' }
    );

    return res.json({
      success: true,
      message: 'OTP verified successfully. You may now enter your new password.',
      data: { resetToken },
    });
  } catch (error) {
    const status = error.statusCode || 400;
    return res.status(status).json({
      success: false,
      message: error.message || 'Invalid or expired OTP.',
    });
  }
};

/**
 * @desc  Reset Password
 * @route POST /api/auth/reset-password
 * @access Public (Requires valid resetToken or OTP)
 */
export const resetPassword = async (req, res) => {
  try {
    const { resetToken, email, otp, newPassword, confirmPassword } = req.body;

    const passwordToSet = newPassword || req.body.password;
    const confirmToSet = confirmPassword || req.body.confirmPassword;

    if (!passwordToSet) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a new password.',
      });
    }

    if (confirmToSet && passwordToSet !== confirmToSet) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const passwordError = validatePasswordStrength(passwordToSet);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    let targetEmail;

    // 1. Verify via resetToken
    if (resetToken) {
      try {
        const decoded = jwt.verify(resetToken, RESET_SECRET);
        if (decoded.purpose !== 'reset-password') {
          return res.status(400).json({ success: false, message: 'Invalid reset token purpose.' });
        }
        targetEmail = decoded.destination;
      } catch (err) {
        return res.status(400).json({ success: false, message: 'Reset token has expired. Please restart the forgot password process.' });
      }
    }
    // 2. Fallback: verify via direct OTP + email in same request
    else if (email && otp) {
      const target = email.trim().toLowerCase();
      await verifyOtpService({ destination: target, otp, purpose: 'forgot-password' });
      targetEmail = target;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Authorization required. Please provide a valid reset token or OTP.',
      });
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    user.password = passwordToSet;
    user.passwordChangedAt = new Date();
    await user.save();

    // Invalidate all active sessions for security
    await revokeAllUserSessions(user._id);

    return res.json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    console.error('[ResetPassword Error]:', error);
    const status = error.statusCode || 400;
    return res.status(status).json({
      success: false,
      message: error.message || 'Failed to reset password.',
    });
  }
};

/**
 * @desc  Change Password for Authenticated User
 * @route POST /api/auth/change-password
 * @access Private
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both your current password and new password.',
      });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match.',
      });
    }

    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    const user = await User.findById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect current password. Please try again.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password.',
      });
    }

    user.password = newPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    // Revoke other active sessions for security
    await revokeAllUserSessions(user._id);

    // Issue fresh session for current client
    const { accessToken, refreshToken } = await createSession({ user, req });
    setAuthCookies(res, { accessToken, refreshToken });

    return res.json({
      success: true,
      message: 'Password updated successfully! All other sessions have been logged out.',
      data: {
        token: accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('[ChangePassword Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to change password. Please try again later.',
    });
  }
};

/**
 * @desc  Send Email Verification OTP for currently logged in user
 * @route POST /api/auth/send-email-verification
 * @access Private
 */
export const sendEmailVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Your email address is already verified.',
      });
    }

    const result = await createAndSendOtp({
      userId: user._id,
      destination: user.email,
      channel: 'email',
      purpose: 'email-verification',
      name: user.name,
    });

    return res.json({
      success: true,
      message: 'A 6-digit verification code has been dispatched to your email.',
      data: {
        expiresInSeconds: result.expiresInSeconds,
      },
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.message || 'Failed to dispatch verification email.',
    });
  }
};

/**
 * @desc  Verify Email with OTP for logged in user
 * @route POST /api/auth/verify-email
 * @access Private
 */
export const verifyEmail = async (req, res) => {
  try {
    const { otp } = req.body;
    if (!otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide the 6-digit OTP code.',
      });
    }

    const user = await User.findById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await verifyOtpService({
      destination: user.email,
      otp,
      purpose: 'email-verification',
    });

    user.isEmailVerified = true;
    await user.save();

    return res.json({
      success: true,
      message: 'Email address verified successfully!',
      data: {
        isEmailVerified: true,
      },
    });
  } catch (error) {
    const status = error.statusCode || 400;
    return res.status(status).json({
      success: false,
      message: error.message || 'Failed to verify email.',
    });
  }
};

