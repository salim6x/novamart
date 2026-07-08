const crypto = require("crypto");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const sendEmail = require("../utils/sendEmail");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/generateTokens");

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

// @desc  Register a new user and send an OTP for email verification
// @route POST /api/auth/register
const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(400, "An account with this email already exists.");

  const otp = generateOtp();
  const user = await User.create({
    name,
    email,
    password,
    emailOtp: otp,
    emailOtpExpires: Date.now() + 10 * 60 * 1000, // 10 minutes
  });

  await sendEmail({
    to: email,
    subject: "Verify your NovaMart account",
    html: `<p>Hi ${name},</p><p>Your verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
  });

  res.status(201).json({
    success: true,
    message: "Account created. Check your email for the verification code.",
    userId: user._id,
  });
});

// @desc  Verify email with OTP
// @route POST /api/auth/verify-otp
const verifyOtp = catchAsync(async (req, res) => {
  const { userId, otp } = req.body;

  const user = await User.findById(userId).select("+emailOtp +emailOtpExpires");
  if (!user) throw new ApiError(404, "User not found.");
  if (user.isEmailVerified) {
    return res.json({ success: true, message: "Email already verified." });
  }
  if (user.emailOtp !== otp || user.emailOtpExpires < Date.now()) {
    throw new ApiError(400, "Invalid or expired verification code.");
  }

  user.isEmailVerified = true;
  user.emailOtp = undefined;
  user.emailOtpExpires = undefined;
  await user.save();

  res.json({ success: true, message: "Email verified. You can now log in." });
});

// @desc  Log in and issue access + refresh tokens
// @route POST /api/auth/login
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password.");
  }
  if (!user.isActive) throw new ApiError(403, "This account has been disabled.");

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshTokens = user.refreshTokens || [];
  user.refreshTokens.push(refreshToken);
  await user.save();

  res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);
  res.json({
    success: true,
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
  });
});

// @desc  Issue a new access token using the refresh token cookie
// @route POST /api/auth/refresh
const refresh = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new ApiError(401, "No refresh token provided.");

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw new ApiError(401, "Invalid or expired refresh token.");
  }

  const user = await User.findById(decoded.id).select("+refreshTokens");
  if (!user || !user.refreshTokens.includes(token)) {
    throw new ApiError(401, "Refresh token is no longer valid.");
  }

  const accessToken = generateAccessToken(user._id, user.role);
  res.json({ success: true, accessToken });
});

// @desc  Log out: revoke the refresh token
// @route POST /api/auth/logout
const logout = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    const decoded = (() => {
      try {
        return verifyRefreshToken(token);
      } catch {
        return null;
      }
    })();
    if (decoded) {
      await User.findByIdAndUpdate(decoded.id, { $pull: { refreshTokens: token } });
    }
  }
  res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);
  res.json({ success: true, message: "Logged out." });
});

// @desc  Request a password reset email
// @route POST /api/auth/forgot-password
const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond with the same message to avoid leaking which emails exist
  const genericResponse = {
    success: true,
    message: "If that email is registered, a reset link has been sent.",
  };
  if (!user) return res.json(genericResponse);

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to: email,
    subject: "Reset your NovaMart password",
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 30 minutes.</p>`,
  });

  res.json(genericResponse);
});

// @desc  Reset password using the emailed token
// @route POST /api/auth/reset-password/:token
const resetPassword = catchAsync(async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) throw new ApiError(400, "Reset link is invalid or has expired.");

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokens = []; // force re-login everywhere
  await user.save();

  res.json({ success: true, message: "Password updated. Please log in." });
});

// @desc  Get the logged-in user's profile
// @route GET /api/auth/me
const getMe = catchAsync(async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = {
  register,
  verifyOtp,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
};
