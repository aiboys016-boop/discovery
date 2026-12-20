import jwt from 'jsonwebtoken';
import User from '../../models/User.js';
import Partner from '../../models/Partner.js';
import { resolveLocation } from '../../services/locationService.js';
import { createAndSendOtp, verifyOtp as verifyOtpService } from '../../services/otpService.js';
import { createSession, setAuthCookies } from '../../services/tokenService.js';
import { sendWelcomeEmail } from '../../services/emailService.js';
import { RESET_SECRET, validatePasswordStrength, serializeUser } from './authHelpers.js';

/**
 * @desc  Register a new user account (Signup)
 * @route POST /api/auth/signup or /api/auth/register
 * @access Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, mobile, phone, password, confirmPassword, location, city, district, interests } = req.body;

    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanMobile = (mobile || phone || '').trim();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, and password.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.',
      });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    // Check duplicate email
    const emailExists = await User.findOne({ email: cleanEmail });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Check duplicate mobile if provided
    if (cleanMobile) {
      const mobileExists = await User.findOne({
        $or: [{ mobile: cleanMobile }, { phone: cleanMobile }],
      });
      if (mobileExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this mobile number already exists.',
        });
      }
    }

    let userLocation = undefined;
    const locInput = location !== undefined ? location : (city ? { city, district } : null);
    if (locInput) {
      const resolved = await resolveLocation(locInput);
      if (resolved) {
        userLocation = {
          city: resolved.city || '',
          district: resolved.district || '',
          state: resolved.state || 'Uttarakhand',
          country: resolved.country || 'India',
        };
        if (
          Array.isArray(resolved.coordinates) &&
          resolved.coordinates.length === 2 &&
          typeof resolved.coordinates[0] === 'number' &&
          typeof resolved.coordinates[1] === 'number' &&
          !isNaN(resolved.coordinates[0]) &&
          !isNaN(resolved.coordinates[1])
        ) {
          userLocation.coordinates = {
            type: 'Point',
            coordinates: [resolved.coordinates[0], resolved.coordinates[1]],
          };
        }
      }
    }

    // Create user (unverified by default)
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile || undefined,
      phone: cleanMobile || undefined,
      password,
      role: 'user',
      isEmailVerified: false,
      isMobileVerified: false,
      isActive: true,
      location: userLocation,
      interests: Array.isArray(interests) ? interests : [],
    });

    // Generate & Dispatch Email Verification OTP
    let otpResult = null;
    let otpError = null;
    try {
      otpResult = await createAndSendOtp({
        userId: user._id,
        destination: user.email,
        channel: 'email',
        purpose: 'signup',
        name: user.name,
      });
    } catch (otpErr) {
      otpError = otpErr.message || 'Email delivery failed.';
      console.warn('[Signup] OTP dispatch notice:', otpError);
    }

    const emailDispatched = Boolean(otpResult?.emailDispatched);
    return res.status(201).json({
      success: true,
      message: emailDispatched
        ? 'Registration successful! A 6-digit verification code has been sent to your email.'
        : 'Account created, but verification email could not be sent right now. Please try Resend OTP.',
      data: {
        userId: user._id,
        email: user.email,
        requiresVerification: true,
        emailDispatched,
        otpError: otpError || undefined,
        devOtp: otpResult?.devOtp,
      },
    });
  } catch (error) {
    console.error('[RegisterUser Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error occurred during signup. Please try again.',
    });
  }
};

/**
 * @desc  Register a new PARTNER account
 * @route POST /api/auth/register-partner
 * @access Public
 */
export const registerPartner = async (req, res) => {
  try {
    const { name, email, mobile, phone, password, confirmPassword, businessName, partnerType } = req.body;

    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanMobile = (mobile || phone || '').trim();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, and password.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.',
      });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Role is strictly forced to 'partner'
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile || undefined,
      phone: cleanMobile || undefined,
      password,
      role: 'partner',
      isEmailVerified: false,
      isMobileVerified: false,
      isActive: true,
    });

    let otpResult = null;
    let otpError = null;
    try {
      otpResult = await createAndSendOtp({
        userId: user._id,
        destination: user.email,
        channel: 'email',
        purpose: 'signup',
        name: user.name,
      });
    } catch (otpErr) {
      otpError = otpErr.message || 'Email delivery failed.';
      console.warn('[RegisterPartner] OTP dispatch notice:', otpError);
    }

    const emailDispatched = Boolean(otpResult?.emailDispatched);
    return res.status(201).json({
      success: true,
      message: emailDispatched
        ? 'Partner account created! Please verify your email with the 6-digit code sent.'
        : 'Partner account created, but verification email could not be sent right now. Please try Resend OTP.',
      data: {
        userId: user._id,
        email: user.email,
        role: user.role,
        requiresVerification: true,
        emailDispatched,
        otpError: otpError || undefined,
        devOtp: otpResult?.devOtp,
      },
    });
  } catch (error) {
    console.error('[RegisterPartner Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error occurred during partner registration.',
    });
  }
};

/**
 * @desc  Verify OTP (for signup, login, email-verification)
 * @route POST /api/auth/verify-otp
 * @access Public
 */
export const verifyOtp = async (req, res) => {
  try {
    const { destination, email, mobile, otp, purpose = 'signup' } = req.body;
    const target = (destination || email || mobile || '').trim().toLowerCase();

    if (!target || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide destination (email or mobile) and 6-digit OTP code.',
      });
    }

    // Verify OTP record
    await verifyOtpService({ destination: target, otp, purpose });

    // Handle according to purpose
    if (purpose === 'signup' || purpose === 'email-verification') {
      const user = await User.findOne({
        $or: [{ email: target }, { mobile: target }, { phone: target }],
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User account associated with this verification not found.',
        });
      }

      if (target.includes('@')) {
        user.isEmailVerified = true;
      } else {
        user.isMobileVerified = true;
      }
      user.lastLogin = new Date();
      await user.save();

      // Dispatch welcome email asynchronously
      sendWelcomeEmail(user.email, user.name).catch(() => {});

      // Establish authenticated session with tokens and HTTP-only cookies
      const { accessToken, refreshToken } = await createSession({ user, req });
      setAuthCookies(res, { accessToken, refreshToken });

      return res.json({
        success: true,
        message: 'Account verified successfully! Welcome to Discovery Uttarakhand.',
        data: {
          ...serializeUser(user),
          token: accessToken,
          refreshToken,
        },
      });
    }

    if (purpose === 'login') {
      const user = await User.findOne({
        $or: [{ email: target }, { mobile: target }, { phone: target }],
      });

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      user.lastLogin = new Date();
      await user.save();

      const { accessToken, refreshToken } = await createSession({ user, req });
      setAuthCookies(res, { accessToken, refreshToken });

      return res.json({
        success: true,
        message: 'Login verification successful!',
        data: {
          ...serializeUser(user),
          token: accessToken,
          refreshToken,
        },
      });
    }

    if (purpose === 'forgot-password') {
      // Create temporary reset token valid for 15 minutes
      const resetToken = jwt.sign(
        { destination: target, purpose: 'reset-password' },
        RESET_SECRET,
        { expiresIn: '15m' }
      );

      return res.json({
        success: true,
        message: 'OTP verified successfully. You may now reset your password.',
        data: { resetToken },
      });
    }

    return res.json({
      success: true,
      message: 'OTP verified successfully.',
    });
  } catch (error) {
    const status = error.statusCode || 400;
    return res.status(status).json({
      success: false,
      message: error.message || 'OTP verification failed.',
    });
  }
};

/**
 * @desc  Resend OTP
 * @route POST /api/auth/resend-otp or /api/auth/send-otp
 * @access Public
 */
export const resendOtp = async (req, res) => {
  try {
    const { destination, email, mobile, purpose = 'signup', channel = 'email' } = req.body;
    const target = (destination || email || mobile || '').trim().toLowerCase();

    if (!target) {
      return res.status(400).json({
        success: false,
        message: 'Please provide destination email or mobile number.',
      });
    }

    const user = await User.findOne({
      $or: [{ email: target }, { mobile: target }, { phone: target }],
    });

    if ((purpose === 'login' || purpose === 'forgot-password') && !user) {
      return res.status(404).json({
        success: false,
        message: 'No registered account found with this email or mobile number.',
      });
    }

    const name = user ? user.name : 'Explorer';

    const result = await createAndSendOtp({
      userId: user?._id || null,
      destination: target,
      channel: target.includes('@') ? 'email' : 'sms',
      purpose,
      name,
    });

    return res.json({
      success: true,
      message: `A new 6-digit verification code has been dispatched to your ${result.channel}.`,
      data: {
        expiresInSeconds: result.expiresInSeconds,
        devOtp: result.devOtp,
      },
    });
  } catch (error) {
    const status = error.statusCode || 400;
    return res.status(status).json({
      success: false,
      message: error.message || 'Failed to dispatch verification code.',
    });
  }
};

