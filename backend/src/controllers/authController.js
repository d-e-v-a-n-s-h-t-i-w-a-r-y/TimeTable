/**
 * Authentication Controller
 * Jira: TM-6 (User Authentication)
 * SRS: TMS-F-001, TMS-SR-001
 */

const User = require('../models/User');
const Faculty = require('../models/Faculty');
const { generateToken, generateRefreshToken } = require('../utils/tokenUtils');
const { authenticator } = require('otplib');
const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');
const AuditLog = require('../models/AuditLog');

// Register (Admin & Technician only)
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, facultyCode, department, contact } = req.body;

    // Only admin and technician can be registered
    if (!['admin', 'technician'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role for registration' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = new User({ name, email, password, role });
    await user.save();

    // If role is teacher, create faculty entry
    if (role === 'teacher' && facultyCode) {
      await Faculty.create({
        userId: user._id,
        facultyCode,
        department,
        contact,
      });
    }

    // Log audit
    await AuditLog.create({
      userId: user._id,
      action: 'create',
      entity: 'user',
      entityId: user._id,
      details: { role },
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

// Login
const login = async (req, res, next) => {
  try {
    const { email, password, totpCode } = req.body;
    
    // Debug logging
    logger.info('Login attempt received', { 
      email: email ? email.substring(0, 10) + '...' : 'missing',
      hasPassword: !!password,
      passwordLength: password?.length,
      bodyKeys: Object.keys(req.body)
    });
    console.log('Login request body:', { email, hasPassword: !!password, passwordLength: password?.length });

    if (!email || !password) {
      logger.warn('Login attempt missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Trim and normalize inputs
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPassword = password.trim();
    
    // Find user with password hash (email is case-insensitive due to lowercase: true)
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash +totpSecret');
    
    if (!user) {
      logger.warn(`Login attempt with non-existent email: ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      logger.warn(`Login attempt for inactive user: ${email}`);
      return res.status(401).json({ message: 'Account is inactive' });
    }

    // Verify password (use normalized password)
    logger.info('Attempting password verification', { 
      email: normalizedEmail,
      passwordType: typeof normalizedPassword,
      passwordLength: normalizedPassword?.length,
      passwordPreview: normalizedPassword ? normalizedPassword.substring(0, 3) + '...' : 'missing',
      originalPasswordLength: password?.length
    });
    const isPasswordValid = await user.comparePassword(normalizedPassword);
    logger.info('Password verification result', { email, isValid: isPasswordValid });
    if (!isPasswordValid) {
      logger.warn(`Invalid password attempt for user: ${email}`, {
        receivedPasswordLength: password?.length,
        receivedPasswordType: typeof password
      });
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // If admin and 2FA is enabled, verify TOTP
    if (user.role === 'admin' && user.totpSecret) {
      if (!totpCode) {
        return res.status(401).json({ message: '2FA code required' });
      }

      const isValid = authenticator.verify({
        token: totpCode,
        secret: user.totpSecret,
      });

      if (!isValid) {
        return res.status(401).json({ message: 'Invalid 2FA code' });
      }
    }

    // Generate tokens
    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    // Log audit
    await AuditLog.create({
      userId: user._id,
      action: 'login',
      entity: 'user',
      details: { ipAddress: req.ip },
    });

    logger.info(`User ${user.email} logged in successfully`);

    res.json({
      message: 'Login successful',
      token,
      refreshToken,
      user: user.toJSON(),
    });
  } catch (error) {
    logger.error(`Login error: ${error.message}`, { stack: error.stack, email: req.body.email });
    next(error);
  }
};

// Setup 2FA for admin
const setup2FA = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+totpSecret');

    if (user.role !== 'admin') {
      return res.status(403).json({ message: '2FA is only available for admins' });
    }

    // Generate secret if not exists
    if (!user.totpSecret) {
      user.totpSecret = authenticator.generateSecret();
      await user.save();
    }

    // Generate QR code
    const otpauth = authenticator.keyuri(
      user.email,
      'Timetable Management System',
      user.totpSecret
    );

    const qrCodeUrl = await QRCode.toDataURL(otpauth);

    res.json({
      secret: user.totpSecret,
      qrCode: qrCodeUrl,
    });
  } catch (error) {
    next(error);
  }
};

// Verify 2FA
const verify2FA = async (req, res, next) => {
  try {
    const { code } = req.body;
    const user = await User.findById(req.user._id).select('+totpSecret');

    if (!user.totpSecret) {
      return res.status(400).json({ message: '2FA not set up' });
    }

    const isValid = authenticator.verify({
      token: code,
      secret: user.totpSecret,
    });

    if (!isValid) {
      return res.status(400).json({ message: 'Invalid 2FA code' });
    }

    res.json({ message: '2FA verified successfully' });
  } catch (error) {
    next(error);
  }
};

// Refresh token
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const newToken = generateToken(user._id, user.role);

    res.json({ token: newToken });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  setup2FA,
  verify2FA,
  refreshToken,
};
