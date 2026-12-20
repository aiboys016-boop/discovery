export const RESET_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'reset-secret';

// Password Strength Helper
export const validatePasswordStrength = (password) => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one numeric digit.';
  }
  return null;
};

// Safe user serializer
export const serializeUser = (user) => ({
  _id: user._id,
  id: user._id,
  name: user.name,
  email: user.email,
  mobile: user.mobile || user.phone || '',
  phone: user.phone || user.mobile || '',
  role: user.role,
  isEmailVerified: Boolean(user.isEmailVerified),
  isMobileVerified: Boolean(user.isMobileVerified),
  isActive: Boolean(user.isActive),
  avatar: user.avatarUrl || user.profileImage?.url || null,
  avatarUrl: user.avatarUrl || user.profileImage?.url || null,
  profileImage: user.profileImage || null,
  location: user.location || null,
  interests: user.interests || [],
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

