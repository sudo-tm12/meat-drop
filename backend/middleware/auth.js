// ============================================================================
// AUTHENTICATION & SECURITY MIDDLEWARE
// Production-grade JWT authentication and authorization
// ============================================================================

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

// ============================================================================
// JWT TOKEN MANAGEMENT
// ============================================================================

/**
 * Generate JWT access token
 * @param {Object} user - User object with user_id, email, user_type
 * @returns {String} JWT token
 */
const generateAccessToken = (user) => {
  const payload = {
    user_id: user.user_id,
    email: user.email,
    user_type: user.user_type,
    iat: Math.floor(Date.now() / 1000)
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'meatdrop-api',
    audience: 'meatdrop-clients'
  });
};

/**
 * Generate JWT refresh token
 * @param {Object} user - User object
 * @returns {String} Refresh token
 */
const generateRefreshToken = (user) => {
  const payload = {
    user_id: user.user_id,
    token_type: 'refresh'
  };
  
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
  });
};

/**
 * Verify JWT token
 * @param {String} token - JWT token
 * @returns {Object} Decoded payload
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'meatdrop-api',
      audience: 'meatdrop-clients'
    });
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// ============================================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================================

/**
 * Authenticate user from JWT token in Authorization header
 * Attaches user object to req.user
 */
const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'NO_AUTH_TOKEN'
        }
      });
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify token
    const decoded = verifyToken(token);
    
    // Check if token is blacklisted (optional - requires Redis)
    if (process.env.REDIS_URL) {
      const isBlacklisted = await checkTokenBlacklist(token);
      if (isBlacklisted) {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Token has been revoked',
            code: 'TOKEN_REVOKED'
          }
        });
      }
    }
    
    // Attach user to request
    req.user = {
      user_id: decoded.user_id,
      email: decoded.email,
      user_type: decoded.user_type
    };
    
    // Log authentication (optional)
    console.log(`[AUTH] User ${decoded.user_id} authenticated`);
    
    next();
  } catch (error) {
    console.error('[AUTH ERROR]', error);
    
    return res.status(401).json({
      success: false,
      error: {
        message: error.message || 'Authentication failed',
        code: 'AUTH_FAILED'
      }
    });
  }
};

/**
 * Optional authentication - proceeds even if no token
 * Used for endpoints that have different behavior for authenticated users
 */
const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      
      req.user = {
        user_id: decoded.user_id,
        email: decoded.email,
        user_type: decoded.user_type
      };
    }
    
    next();
  } catch (error) {
    // Continue without user
    next();
  }
};

// ============================================================================
// AUTHORIZATION MIDDLEWARE
// ============================================================================

/**
 * Require specific user type(s)
 * @param  {...String} allowedTypes - Allowed user types
 * @returns {Function} Express middleware
 */
const authorize = (...allowedTypes) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'NO_USER'
        }
      });
    }
    
    if (!allowedTypes.includes(req.user.user_type)) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Insufficient permissions',
          code: 'FORBIDDEN',
          required: allowedTypes,
          current: req.user.user_type
        }
      });
    }
    
    next();
  };
};

/**
 * Require user to own the resource
 * @param {String} paramName - Name of URL parameter containing user_id
 * @returns {Function} Express middleware
 */
const authorizeOwner = (paramName = 'user_id') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required' }
      });
    }
    
    const resourceUserId = req.params[paramName] || req.body[paramName];
    
    if (req.user.user_id !== resourceUserId) {
      // Allow platform admins to access any resource
      if (req.user.user_type !== 'platform_admin') {
        return res.status(403).json({
          success: false,
          error: {
            message: 'You can only access your own resources',
            code: 'NOT_OWNER'
          }
        });
      }
    }
    
    next();
  };
};

// ============================================================================
// PASSWORD HASHING
// ============================================================================

/**
 * Hash password using bcrypt
 * @param {String} password - Plain text password
 * @returns {Promise<String>} Hashed password
 */
const hashPassword = async (password) => {
  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
  return await bcrypt.hash(password, rounds);
};

/**
 * Compare password with hash
 * @param {String} password - Plain text password
 * @param {String} hash - Hashed password
 * @returns {Promise<Boolean>} Match result
 */
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// ============================================================================
// RATE LIMITING
// ============================================================================

/**
 * General API rate limiter
 */
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: {
    success: false,
    error: {
      message: 'Too many requests, please try again later',
      code: 'RATE_LIMIT_EXCEEDED'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admins
    return req.user?.user_type === 'platform_admin';
  }
});

/**
 * Strict rate limiter for authentication endpoints
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  skipSuccessfulRequests: true,
  message: {
    success: false,
    error: {
      message: 'Too many authentication attempts, please try again later',
      code: 'AUTH_RATE_LIMIT'
    }
  }
});

/**
 * Rate limiter for order creation
 */
const orderRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 orders per hour
  message: {
    success: false,
    error: {
      message: 'Order limit reached, please try again later',
      code: 'ORDER_RATE_LIMIT'
    }
  }
});

// ============================================================================
// TOKEN BLACKLIST (Redis-based)
// ============================================================================

let redisClient = null;

/**
 * Initialize Redis connection for token blacklist
 */
const initializeRedis = async () => {
  if (process.env.REDIS_URL) {
    const Redis = require('ioredis');
    redisClient = new Redis(process.env.REDIS_URL);
    
    redisClient.on('error', (err) => {
      console.error('[REDIS ERROR]', err);
    });
  }
};

/**
 * Blacklist a token (for logout)
 * @param {String} token - JWT token to blacklist
 */
const blacklistToken = async (token) => {
  if (!redisClient) return;
  
  try {
    const decoded = jwt.decode(token);
    const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
    
    if (expiresIn > 0) {
      await redisClient.setex(`blacklist:${token}`, expiresIn, '1');
    }
  } catch (error) {
    console.error('[BLACKLIST ERROR]', error);
  }
};

/**
 * Check if token is blacklisted
 * @param {String} token - JWT token
 * @returns {Promise<Boolean>} Is blacklisted
 */
const checkTokenBlacklist = async (token) => {
  if (!redisClient) return false;
  
  try {
    const result = await redisClient.get(`blacklist:${token}`);
    return result === '1';
  } catch (error) {
    console.error('[BLACKLIST CHECK ERROR]', error);
    return false;
  }
};

// ============================================================================
// SECURITY HEADERS
// ============================================================================

/**
 * Add security headers to responses
 */
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Content Security Policy (adjust as needed)
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
  );
  
  next();
};

// ============================================================================
// API KEY AUTHENTICATION (for internal services)
// ============================================================================

/**
 * Authenticate using API key for internal services
 */
const authenticateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      error: { message: 'API key required' }
    });
  }
  
  // Verify API key (store in environment or database)
  const validApiKeys = (process.env.VALID_API_KEYS || '').split(',');
  
  if (!validApiKeys.includes(apiKey)) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid API key' }
    });
  }
  
  // Mark request as internal
  req.isInternal = true;
  
  next();
};

// ============================================================================
// WEBHOOK SIGNATURE VERIFICATION
// ============================================================================

/**
 * Verify webhook signature (for payment gateways)
 * @param {String} secret - Webhook secret
 * @returns {Function} Express middleware
 */
const verifyWebhookSignature = (secret) => {
  return (req, res, next) => {
    const signature = req.headers['x-webhook-signature'] || req.headers['x-payfast-signature'];
    
    if (!signature) {
      return res.status(401).json({
        success: false,
        error: { message: 'Webhook signature required' }
      });
    }
    
    // Generate expected signature
    const payload = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
    
    // Compare signatures (timing-safe)
    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
    
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid webhook signature' }
      });
    }
    
    next();
  };
};

// ============================================================================
// REQUEST LOGGING
// ============================================================================

/**
 * Log all requests for audit trail
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Log after response
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    const logData = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      user: req.user?.user_id || 'anonymous',
      userAgent: req.headers['user-agent']
    };
    
    // Log to console (in production, use proper logging service)
    console.log(JSON.stringify(logData));
    
    // Log to database for audit trail (optional)
    if (process.env.ENABLE_AUDIT_LOG === 'true') {
      // Save to audit_logs table
    }
  });
  
  next();
};

// ============================================================================
// INPUT SANITIZATION
// ============================================================================

/**
 * Sanitize user input to prevent XSS and injection
 */
const sanitizeInput = (req, res, next) => {
  // Sanitize body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  
  // Sanitize query params
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  
  next();
};

/**
 * Recursively sanitize object
 */
const sanitizeObject = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return sanitizeString(obj);
  }
  
  const sanitized = Array.isArray(obj) ? [] : {};
  
  for (const key in obj) {
    sanitized[key] = sanitizeObject(obj[key]);
  }
  
  return sanitized;
};

/**
 * Sanitize string value
 */
const sanitizeString = (value) => {
  if (typeof value !== 'string') {
    return value;
  }
  
  // Remove potential XSS
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  // Token management
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  
  // Authentication
  authenticate,
  optionalAuthenticate,
  
  // Authorization
  authorize,
  authorizeOwner,
  
  // Password
  hashPassword,
  comparePassword,
  
  // Rate limiting
  apiRateLimiter,
  authRateLimiter,
  orderRateLimiter,
  
  // Token blacklist
  initializeRedis,
  blacklistToken,
  checkTokenBlacklist,
  
  // Security
  securityHeaders,
  authenticateApiKey,
  verifyWebhookSignature,
  
  // Logging & sanitization
  requestLogger,
  sanitizeInput
};

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/*
// 1. Protect route with authentication
app.get('/api/v1/orders', authenticate, getOrders);

// 2. Require specific user type
app.post('/api/v1/admin/users', authenticate, authorize('platform_admin'), createUser);

// 3. Multiple allowed types
app.put('/api/v1/orders/:id', authenticate, authorize('customer', 'platform_admin'), updateOrder);

// 4. Require ownership
app.get('/api/v1/users/:user_id/profile', authenticate, authorizeOwner('user_id'), getProfile);

// 5. Rate limiting
app.post('/api/v1/auth/login', authRateLimiter, login);
app.post('/api/v1/orders', authenticate, orderRateLimiter, createOrder);

// 6. Webhook verification
app.post('/api/v1/webhooks/payfast', 
  verifyWebhookSignature(process.env.PAYFAST_WEBHOOK_SECRET),
  handlePayfastWebhook
);

// 7. API key for internal services
app.post('/api/v1/internal/cleanup', authenticateApiKey, cleanupDatabase);

// 8. Apply all security middleware globally
app.use(securityHeaders);
app.use(requestLogger);
app.use(sanitizeInput);
app.use(apiRateLimiter);
*/