const jwt = require('jsonwebtoken');
const beauticians = require('../model/beauticianModel');

// =================== BASIC JWT MIDDLEWARE ===================

/**
 * Basic JWT Authentication Middleware
 * Verifies JWT token from Authorization header
 */
const jwtMiddleware = (req, res, next) => {
    console.log("Inside jwtMiddleware");
    
    try {
        // Get token from headers
        const authHeader = req.headers["authorization"];
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Authorisation failed!! Token missing"
            });
        }
        
        const token = authHeader.split(" ")[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authorisation failed!! Token missing"
            });
        }
        
        // Verify token
        const jwtResponse = jwt.verify(token, process.env.JWTSECRET || process.env.JWT_SECRET);
        console.log(jwtResponse);
        
        // Attach payload to request
        req.payload = jwtResponse.userMail || jwtResponse.email;
        req.user = jwtResponse; // Full user data
        
        next();
    } catch (error) {
        console.error("JWT Middleware Error:", error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Authorisation failed!! Token has expired"
            });
        }
        
        return res.status(401).json({
            success: false,
            message: "Authorisation failed!! Invalid Token"
        });
    }
};

// =================== BEAUTICIAN SPECIFIC MIDDLEWARE ===================

/**
 * Beautician Authentication Middleware
 * Verifies JWT token and checks if user is an approved beautician
 */
const beauticianAuthMiddleware = async (req, res, next) => {
    console.log("Inside beauticianAuthMiddleware");
    
    try {
        // Get token from headers
        const authHeader = req.headers["authorization"];
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            });
        }
        
        const token = authHeader.split(" ")[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token missing."
            });
        }
        
        // Verify token
        const jwtResponse = jwt.verify(token, process.env.JWTSECRET || process.env.JWT_SECRET);
        console.log("JWT Response:", jwtResponse);
        
        // Check if user is a beautician
        if (jwtResponse.role !== 'beautician') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Beautician role required."
            });
        }
        
        // Verify beautician exists and is approved
        const beautician = await beauticians.findById(jwtResponse.id);
        
        if (!beautician) {
            return res.status(404).json({
                success: false,
                message: "Beautician account not found."
            });
        }
        
        if (beautician.status !== 'approved') {
            return res.status(403).json({
                success: false,
                message: `Access denied. Your account is ${beautician.status}.`,
                status: beautician.status
            });
        }
        
        // Attach data to request
        req.payload = jwtResponse.email || jwtResponse.userMail;
        req.user = jwtResponse;
        req.beautician = beautician;
        
        next();
    } catch (error) {
        console.error("Beautician Auth Middleware Error:", error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Token has expired. Please login again."
            });
        }
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: "Invalid token. Authentication failed."
            });
        }
        
        return res.status(401).json({
            success: false,
            message: "Authentication failed."
        });
    }
};

// =================== ADMIN MIDDLEWARE ===================

/**
 * Admin Authentication Middleware
 * Verifies JWT token and checks if user is an admin
 */
const adminAuthMiddleware = (req, res, next) => {
    console.log("Inside adminAuthMiddleware");
    
    try {
        // Get token from headers
        const authHeader = req.headers["authorization"];
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            });
        }
        
        const token = authHeader.split(" ")[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Token missing."
            });
        }
        
        // Verify token
        const jwtResponse = jwt.verify(token, process.env.JWTSECRET || process.env.JWT_SECRET);
        console.log("JWT Response:", jwtResponse);
        
        // Check if user is admin
        if (jwtResponse.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin privileges required."
            });
        }
        
        // Attach data to request
        req.payload = jwtResponse.email || jwtResponse.userMail;
        req.user = jwtResponse;
        
        next();
    } catch (error) {
        console.error("Admin Auth Middleware Error:", error);
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: "Token has expired. Please login again."
            });
        }
        
        return res.status(403).json({
            success: false,
            message: "Admin authentication failed."
        });
    }
};

// =================== RESOURCE OWNER MIDDLEWARE ===================

/**
 * Resource Owner Middleware
 * Verifies that the authenticated user is accessing their own resource
 * Use this AFTER jwtMiddleware or beauticianAuthMiddleware
 */
const resourceOwnerMiddleware = (req, res, next) => {
    console.log("Inside resourceOwnerMiddleware");
    
    try {
        const requestedId = req.params.id;
        const authenticatedUserId = req.user?.id;
        
        if (!authenticatedUserId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }
        
        if (requestedId !== authenticatedUserId) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You can only access your own resources."
            });
        }
        
        next();
    } catch (error) {
        console.error("Resource Owner Middleware Error:", error);
        return res.status(403).json({
            success: false,
            message: "Access verification failed."
        });
    }
};

// =================== OPTIONAL AUTH MIDDLEWARE ===================

/**
 * Optional Authentication Middleware
 * Attaches user data if token is present, but doesn't require it
 */
const optionalAuthMiddleware = (req, res, next) => {
    console.log("Inside optionalAuthMiddleware");
    
    try {
        const authHeader = req.headers["authorization"];
        
        if (!authHeader) {
            req.user = null;
            req.payload = null;
            return next();
        }
        
        const token = authHeader.split(" ")[1];
        
        if (!token) {
            req.user = null;
            req.payload = null;
            return next();
        }
        
        // Try to verify token
        const jwtResponse = jwt.verify(token, process.env.JWTSECRET || process.env.JWT_SECRET);
        req.payload = jwtResponse.email || jwtResponse.userMail;
        req.user = jwtResponse;
        
        next();
    } catch (error) {
        // If token is invalid, just continue without user data
        console.log("Optional auth failed, continuing without user data");
        req.user = null;
        req.payload = null;
        next();
    }
};

// =================== EXPORTS ===================

module.exports = jwtMiddleware;

// Named exports for additional middleware
module.exports.jwtMiddleware = jwtMiddleware;
module.exports.beauticianAuthMiddleware = beauticianAuthMiddleware;
module.exports.adminAuthMiddleware = adminAuthMiddleware;
module.exports.resourceOwnerMiddleware = resourceOwnerMiddleware;
module.exports.optionalAuthMiddleware = optionalAuthMiddleware;