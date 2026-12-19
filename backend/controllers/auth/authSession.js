import crypto from 'crypto';
import User from '../../models/User.js';
import { createAndSendOtp } from '../../services/otpService.js';
import {
  createSession,
  rotateRefreshToken,
  revokeSession,
  setAuthCookies,
  clearAuthCookies,
} from '../../services/tokenService.js';
import { serializeUser } from './authHelpers.js';

/**
 * @desc  Authenticate User (Login with Email/Mobile + Password)
 * @route POST /api/auth/login
 * @access Public
 */
export const loginUser = async (req, res) => {
  try {
    const { email, mobile, identifier, password } = req.body;

    const rawTarget = (identifier || email || mobile || '').trim();
    const cleanPassword = (password || '').trim();

    if (!rawTarget || !cleanPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/mobile and password.',
      });
    }

    const isEmail = rawTarget.includes('@');
    const cleanTarget = rawTarget.toLowerCase();

    // Query user by email or mobile/phone
    const user = await User.findOne(
      isEmail
        ? { email: cleanTarget }
        : { $or: [{ mobile: rawTarget }, { phone: rawTarget }] }
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email/phone and password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    const isMatch = await user.matchPassword(cleanPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email/phone and password.',
      });
    }

    // Check account verification status
    if (!user.isEmailVerified && !user.googleId) {
      // Auto-dispatch verification OTP so user can immediately verify
      try {
        await createAndSendOtp({
          userId: user._id,
          destination: user.email,
          channel: 'email',
          purpose: 'signup',
          name: user.name,
        });
      } catch (otpErr) {
        console.warn('[Login Notice] OTP dispatch error:', otpErr.message);
      }

      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_NOT_VERIFIED',
        message: 'Account not verified. A 6-digit OTP has been sent to your email. Please verify to continue.',
        data: {
          userId: user._id,
          email: user.email,
          requiresVerification: true,
        },
      });
    }

    // Update lastLogin
    user.lastLogin = new Date();
    await user.save();

    // Create session and set HTTP-only cookies
    const { accessToken, refreshToken } = await createSession({ user, req });
    setAuthCookies(res, { accessToken, refreshToken });

    return res.json({
      success: true,
      message: 'Login successful!',
      data: {
        ...serializeUser(user),
        token: accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('[LoginUser Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again later.',
    });
  }
};

/**
 * @desc  Rotate Refresh Token and issue new Access Token
 * @route POST /api/auth/refresh
 * @access Public (token in cookie or body)
 */
export const refreshSession = async (req, res) => {
  try {
    const incomingToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token not found. Please log in again.',
      });
    }

    const { accessToken, refreshToken } = await rotateRefreshToken(incomingToken, req);
    setAuthCookies(res, { accessToken, refreshToken });

    return res.json({
      success: true,
      message: 'Token refreshed successfully.',
      data: {
        token: accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    clearAuthCookies(res);
    const status = error.statusCode || 401;
    return res.status(status).json({
      success: false,
      message: error.message || 'Session expired. Please log in again.',
    });
  }
};

/**
 * @desc  Logout User & Revoke Session
 * @route POST /api/auth/logout
 * @access Public / Private
 */
export const logoutUser = async (req, res) => {
  try {
    const incomingToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (incomingToken) {
      await revokeSession(incomingToken);
    }

    clearAuthCookies(res);
    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    clearAuthCookies(res);
    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  }
};


/**
 * @desc  Get Authenticated User Profile
 * @route GET /api/auth/me
 * @access Private
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({
      success: true,
      data: serializeUser(user),
    });
  } catch (error) {
    console.error('[GetMe Error]:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving user.' });
  }
};

/**
 * @desc   Authenticate user via Google OAuth 2.0 / One-Tap JWT credential
 * @route  POST /api/auth/google
 * @access Public
 */
export const googleAuth = async (req, res) => {
  try {
    const { credential, accessToken: googleAccessToken, role = 'user' } = req.body;

    if (!credential && !googleAccessToken) {
      return res.status(400).json({ success: false, message: 'Google credential or access token is required.' });
    }

    let payload = null;
    let isRealGoogleToken = false;

    if (credential) {
      try {
        const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (googleRes.ok) {
          try {
            payload = await googleRes.json();
            isRealGoogleToken = true;
            console.log('[GoogleAuth] Verified real Google token via tokeninfo endpoint');
          } catch (jsonErr) {
            console.warn('[GoogleAuth] Failed to parse JSON response from tokeninfo endpoint:', jsonErr.message);
          }
        }
      } catch (fetchErr) {
        console.warn('[GoogleAuth] Direct tokeninfo warning:', fetchErr.message);
      }
    }

    // Verify real Google OAuth 2.0 access token directly against Google userinfo
    if (!payload && googleAccessToken) {
      try {
        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${googleAccessToken}` },
        });
        if (userInfoRes.ok) {
          const info = await userInfoRes.json();
          if (info?.email && info?.sub) {
            payload = info;
            isRealGoogleToken = true;
            console.log('[GoogleAuth] Verified real Google access token via userinfo endpoint');
          }
        }
      } catch (fetchErr) {
        console.warn('[GoogleAuth] Userinfo verification warning:', fetchErr.message);
      }
    }

    // Security: NEVER accept unsigned JWT payloads in production (prevents account takeover)
    if (!payload && credential && process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEV_GOOGLE_MOCK === 'true') {
      try {
        const parts = credential.split('.');
        if (parts.length === 3) {
          const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
          const parsed = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
          if (parsed?.sub?.startsWith('google_oauth_')) {
            payload = parsed;
            isRealGoogleToken = false;
            console.warn('[GoogleAuth] Dev-only mock Google token accepted (ALLOW_DEV_GOOGLE_MOCK=true)');
          }
        }
      } catch (parseErr) {
        console.error('[GoogleAuth] Failed to parse dev mock JWT payload:', parseErr);
      }
    }

    if (!payload || !payload.email || (isRealGoogleToken && String(payload.email_verified) === 'false')) {
      return res.status(400).json({ success: false, message: 'Invalid Google credential or token expired.' });
    }

    if (isRealGoogleToken) {
      console.log('[GoogleAuth] Processing REAL Google authentication for:', payload.email);
    } else {
      console.warn('[GoogleAuth] Processing FALLBACK/MOCK Google authentication for:', payload.email);
    }

    const { email, name, sub: googleId, picture } = payload;
    const cleanEmail = email.toLowerCase().trim();
    const assignedRole = role === 'partner' ? 'partner' : 'user';

    let user = await User.findOne({
      $or: [
        { googleId },
        { email: cleanEmail },
      ],
    });

    if (user) {
      let needsSave = false;
      if (!user.googleId) {
        user.googleId = googleId;
        needsSave = true;
      }
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
        needsSave = true;
      }
      if (picture && !user.avatarUrl && (!user.profileImage || !user.profileImage.url)) {
        user.avatarUrl = picture;
        needsSave = true;
      }
      user.lastLogin = new Date();
      if (needsSave) {
        await user.save();
      }
    } else {
      const randomPassword = crypto.randomBytes(32).toString('hex') + '!Google2026';
      user = await User.create({
        name: name || 'Himalayan Explorer',
        email: cleanEmail,
        googleId,
        avatarUrl: picture || null,
        password: randomPassword,
        role: assignedRole,
        isEmailVerified: true,
        isActive: true,
        lastLogin: new Date(),
      });
    }

    const { accessToken, refreshToken } = await createSession({ user, req });
    setAuthCookies(res, { accessToken, refreshToken });

    return res.json({
      success: true,
      data: {
        ...serializeUser(user),
        token: accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('Google authentication error:', error);
    return res.status(500).json({ success: false, message: 'Server error during Google authentication.' });
  }
};
