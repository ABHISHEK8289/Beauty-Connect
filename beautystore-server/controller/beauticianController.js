const beauticians = require('../model/beauticianModel');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt'); // For password hashing (recommended)

// ==================== AUTHENTICATION ====================

// Beautician Login
exports.beauticianLoginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find beautician by email
    const beautician = await beauticians.findOne({ 
      email: email.toLowerCase().trim() 
    });

    if (!beautician) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check account status
    if (beautician.status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${beautician.status}. Only approved accounts can login.`,
        status: beautician.status
      });
    }

    // Verify password (plain text comparison - consider using bcrypt)
    if (password !== beautician.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: beautician._id, 
        email: beautician.email,
        role: 'beautician'
      },
      process.env.JWT_SECRET || 'your-secret-key-here',
      { expiresIn: '7d' }
    );

    // Prepare response data (exclude password)
    const beauticianData = {
      _id: beautician._id,
      fullName: beautician.fullName,
      email: beautician.email,
      phone: beautician.phone,
      location: beautician.location,
      specialty: beautician.specialty,
      experience: beautician.experience,
      bio: beautician.bio,
      services: beautician.services,
      availability: beautician.availability,
      priceRange: beautician.priceRange,
      profilepic: beautician.profilepic,
      portfolio: beautician.portfolio,
      certifications: beautician.certifications,
      status: beautician.status,
      role: beautician.role,
      createdAt: beautician.createdAt
    };

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      beautician: beauticianData
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// ==================== REGISTRATION ====================

// Register Beautician
exports.registerBeauticianController = async (req, res) => {
    try {
        // Parse form data
        let formData;
        try {
            formData = JSON.parse(req.body.data);
        } catch (parseError) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid data format. Please check your form data.'
            });
        }

        // Validate required fields
        const requiredFields = ['fullName', 'email', 'password', 'phone', 'location', 'specialty', 'experience'];
        const missingFields = requiredFields.filter(field => !formData[field]);
        
        if (missingFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${missingFields.join(', ')}`
            });
        }

        // Clean and validate email
        const cleanEmail = formData.email.toLowerCase().trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        // Check if email already exists
        const existingBeautician = await beauticians.findOne({ email: cleanEmail });
        
        if (existingBeautician) {
            return res.status(400).json({ 
                success: false, 
                message: 'This email is already registered. Please use a different email or try logging in.' 
            });
        }

        // Extract uploaded files
        let profilepic = null;
        let certifications = [];
        let portfolio = [];

        if (req.files) {
            // Handle profile picture
            if (req.files['profilepic'] && req.files['profilepic'][0]) {
                profilepic = req.files['profilepic'][0].filename;
            }
            
            // Handle certifications
            if (req.files['certifications']) {
                certifications = req.files['certifications'].map(file => file.filename);
            }
            
            // Handle portfolio images (optional)
            if (req.files['portfolio']) {
                portfolio = req.files['portfolio'].map(file => file.filename);
                
                // Validate portfolio limit
                if (portfolio.length > 20) {
                    return res.status(400).json({
                        success: false,
                        message: 'Portfolio limit exceeded. Maximum 20 images allowed.'
                    });
                }
            }
        }

        // Create beautician object
        const beauticianData = {
            fullName: formData.fullName.trim(),
            email: cleanEmail,
            password: formData.password, // TODO: Hash password using bcrypt
            phone: formData.phone.trim(),
            location: formData.location.trim(),
            specialty: formData.specialty,
            experience: formData.experience,
            bio: formData.bio ? formData.bio.trim() : '',
            services: formData.services || [],
            priceRange: formData.priceRange || '',
            availability: formData.availability || [],
            profilepic: profilepic,
            certifications: certifications,
            portfolio: portfolio,
            role: 'beautician',
            status: 'pending'
        };

        // Save to database
        const newBeautician = new beauticians(beauticianData);
        await newBeautician.save();

        // Send success response
        res.status(201).json({ 
            success: true, 
            message: portfolio.length > 0 
                ? `Registration submitted successfully! We will review your application within 2-3 business days. Portfolio uploaded: ${portfolio.length} image(s).`
                : 'Registration submitted successfully! We will review your application within 2-3 business days.',
            data: {
                id: newBeautician._id,
                fullName: newBeautician.fullName,
                email: newBeautician.email,
                phone: newBeautician.phone,
                location: newBeautician.location,
                specialty: newBeautician.specialty,
                profilepic: newBeautician.profilepic,
                portfolioCount: portfolio.length,
                status: newBeautician.status,
                createdAt: newBeautician.createdAt
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ 
                success: false, 
                message: 'Validation error: ' + messages.join(', ')
            });
        }

        // Handle duplicate key errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            const value = error.keyValue[field];
            
            let message = '';
            if (field === 'email') {
                message = `This email address "${value}" is already registered. Please use a different email or try logging in.`;
            } else {
                message = `This ${field} "${value}" is already taken.`;
            }
            
            return res.status(400).json({ 
                success: false, 
                message: message
            });
        }

        // Generic error
        res.status(500).json({ 
            success: false, 
            message: 'Error submitting registration. Please try again later.'
        });
    }
};

// ==================== ADMIN OPERATIONS ====================

// Get All Beauticians (Admin)
exports.getAllBeauticiansController = async (req, res) => {
    try {
        const { status, specialty, location, search } = req.query;
        
        // Build filter object
        let filter = {};
        
        if (status) {
            filter.status = status;
        }
        
        if (specialty) {
            filter.specialty = specialty;
        }
        
        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }
        
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }
        
        const allBeauticians = await beauticians
            .find(filter)
            .select('-password') // Exclude password from results
            .sort({ createdAt: -1 });
            
        res.status(200).json({ 
            success: true, 
            count: allBeauticians.length,
            data: allBeauticians 
        });
    } catch (error) {
        console.error('Get all beauticians error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching beauticians',
            error: error.message 
        });
    }
};

// Get Pending Beauticians (Admin)
exports.getPendingBeauticiansController = async (req, res) => {
    try {
        const pendingBeauticians = await beauticians
            .find({ status: 'pending' })
            .select('-password')
            .sort({ createdAt: -1 });
            
        res.status(200).json({ 
            success: true, 
            count: pendingBeauticians.length,
            data: pendingBeauticians 
        });
    } catch (error) {
        console.error('Get pending beauticians error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching pending beauticians',
            error: error.message 
        });
    }
};

// Update Beautician Status (Admin)
exports.updateBeauticianStatusController = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid status. Must be "approved", "rejected", or "pending"' 
            });
        }

        // Update beautician
        const updatedBeautician = await beauticians.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedBeautician) {
            return res.status(404).json({ 
                success: false, 
                message: 'Beautician not found' 
            });
        }

        res.status(200).json({ 
            success: true, 
            message: `Beautician ${status} successfully`,
            data: updatedBeautician 
        });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error updating beautician status',
            error: error.message 
        });
    }
};

// Delete Beautician (Admin)
exports.deleteBeauticianController = async (req, res) => {
    try {
        const { id } = req.params;

        // Find beautician
        const beautician = await beauticians.findById(id);
        
        if (!beautician) {
            return res.status(404).json({ 
                success: false, 
                message: 'Beautician not found' 
            });
        }

        const uploadsPath = path.join(__dirname, '../uploads');
        
        // Delete profile picture
        if (beautician.profilepic) {
            const profilepicPath = path.join(uploadsPath, beautician.profilepic);
            if (fs.existsSync(profilepicPath)) {
                try {
                    fs.unlinkSync(profilepicPath);
                    console.log(`Deleted profile picture: ${beautician.profilepic}`);
                } catch (err) {
                    console.error(`Error deleting profile picture: ${err.message}`);
                }
            }
        }

        // Delete certifications
        if (beautician.certifications && beautician.certifications.length > 0) {
            beautician.certifications.forEach(cert => {
                const certPath = path.join(uploadsPath, cert);
                if (fs.existsSync(certPath)) {
                    try {
                        fs.unlinkSync(certPath);
                        console.log(`Deleted certification: ${cert}`);
                    } catch (err) {
                        console.error(`Error deleting certification: ${err.message}`);
                    }
                }
            });
        }

        // Delete beautician from database
        await beauticians.findByIdAndDelete(id);

        res.status(200).json({ 
            success: true, 
            message: 'Beautician and associated files deleted successfully'
        });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error deleting beautician',
            error: error.message 
        });
    }
};

// ==================== PUBLIC OPERATIONS ====================

// Get Approved Beauticians (Public)
exports.getApprovedBeauticiansController = async (req, res) => {
    try {
        const { specialty, location, services, priceRange, search } = req.query;
        
        // Build filter object
        let filter = { status: 'approved' };
        
        if (specialty) {
            filter.specialty = specialty;
        }
        
        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }
        
        if (services) {
            filter.services = { $in: services.split(',') };
        }
        
        if (priceRange) {
            filter.priceRange = priceRange;
        }
        
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { bio: { $regex: search, $options: 'i' } },
                { specialty: { $regex: search, $options: 'i' } }
            ];
        }
        
        const approvedBeauticians = await beauticians
            .find(filter)
            .select('-password') // Exclude password
            .sort({ createdAt: -1 });
            
        res.status(200).json({ 
            success: true, 
            count: approvedBeauticians.length,
            data: approvedBeauticians 
        });
    } catch (error) {
        console.error('Get approved beauticians error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching beauticians',
            error: error.message 
        });
    }
};

// Get Single Beautician by ID (Public)
exports.getBeauticianByIdController = async (req, res) => {
    try {
        const { id } = req.params;
        
        const beautician = await beauticians
            .findById(id)
            .select('-password'); // Exclude password
        
        if (!beautician) {
            return res.status(404).json({ 
                success: false, 
                message: 'Beautician not found' 
            });
        }

        res.status(200).json({ 
            success: true, 
            data: beautician 
        });
    } catch (error) {
        console.error('Get beautician by ID error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching beautician',
            error: error.message 
        });
    }
};

// ==================== BEAUTICIAN PROFILE OPERATIONS ====================

// Update Beautician Profile (Self)
exports.updateBeauticianProfileController = async (req, res) => {
    try {
        const { id } = req.params;

        // Parse the 'data' JSON string sent from FormData (frontend appends profile fields as JSON)
        let updates = {};
        if (req.body.data) {
            try {
                updates = JSON.parse(req.body.data);
            } catch (parseErr) {
                return res.status(400).json({ success: false, message: 'Invalid data format in request body' });
            }
        } else {
            updates = { ...req.body }; // fallback for non-FormData requests
        }

        // Remove fields that shouldn't be updated directly
        delete updates.password; // Use separate endpoint for password
        delete updates.email; // Email shouldn't be changed
        delete updates.status; // Only admin can change status
        delete updates.role; // Role shouldn't be changed
        delete updates._id;

        // Handle file uploads if present
        if (req.files) {
            if (req.files['profilepic'] && req.files['profilepic'][0]) {
                // Delete old profile picture
                const oldBeautician = await beauticians.findById(id);
                if (oldBeautician && oldBeautician.profilepic) {
                    const oldPath = path.join(__dirname, '../uploads', oldBeautician.profilepic);
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath);
                    }
                }
                updates.profilepic = req.files['profilepic'][0].filename;
            }
            
            if (req.files['certifications']) {
                const newCerts = req.files['certifications'].map(file => file.filename);
                updates.certifications = [...(updates.certifications || []), ...newCerts];
            }
        }

        // Update beautician
        const updatedBeautician = await beauticians.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedBeautician) {
            return res.status(404).json({ 
                success: false, 
                message: 'Beautician not found' 
            });
        }

        res.status(200).json({ 
            success: true, 
            message: 'Profile updated successfully',
            data: updatedBeautician 
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error updating profile',
            error: error.message 
        });
    }
};

// Change Password (Self)
exports.changePasswordController = async (req, res) => {
    try {
        const { id } = req.params;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required'
            });
        }

        const beautician = await beauticians.findById(id);

        if (!beautician) {
            return res.status(404).json({
                success: false,
                message: 'Beautician not found'
            });
        }

        // Verify current password
        if (currentPassword !== beautician.password) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password (TODO: Hash with bcrypt)
        beautician.password = newPassword;
        await beautician.save();

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Error changing password',
            error: error.message
        });
    }
};

// Get Beautician Statistics (Admin)
exports.getBeauticianStatsController = async (req, res) => {
    try {
        const totalCount = await beauticians.countDocuments();
        const approvedCount = await beauticians.countDocuments({ status: 'approved' });
        const pendingCount = await beauticians.countDocuments({ status: 'pending' });
        const rejectedCount = await beauticians.countDocuments({ status: 'rejected' });

        // Get beauticians by specialty
        const specialtyStats = await beauticians.aggregate([
            {
                $group: {
                    _id: '$specialty',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get beauticians by location
        const locationStats = await beauticians.aggregate([
            {
                $group: {
                    _id: '$location',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                total: totalCount,
                approved: approvedCount,
                pending: pendingCount,
                rejected: rejectedCount,
                bySpecialty: specialtyStats,
                byLocation: locationStats
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
};

// ==================== PORTFOLIO OPERATIONS ====================

// Add Portfolio Images
exports.addPortfolioImagesController = async (req, res) => {
    try {
        const { id } = req.params;

        if (!req.files || !req.files['portfolio'] || req.files['portfolio'].length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No portfolio images uploaded'
            });
        }

        const beautician = await beauticians.findById(id);

        if (!beautician) {
            return res.status(404).json({
                success: false,
                message: 'Beautician not found'
            });
        }

        // Get existing portfolio or initialize empty array
        const currentPortfolio = beautician.portfolio || [];
        
        // Get new image filenames
        const newImages = req.files['portfolio'].map(file => file.filename);

        // Check if adding new images would exceed limit
        if (currentPortfolio.length + newImages.length > 20) {
            // Delete uploaded files since we can't accept them
            newImages.forEach(filename => {
                const filePath = path.join(__dirname, '../uploads', filename);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            });

            return res.status(400).json({
                success: false,
                message: `Portfolio limit exceeded. You can only have 20 images. Current: ${currentPortfolio.length}, Trying to add: ${newImages.length}`
            });
        }

        // Add new images to portfolio
        const updatedPortfolio = [...currentPortfolio, ...newImages];

        // Update beautician
        const updatedBeautician = await beauticians.findByIdAndUpdate(
            id,
            { portfolio: updatedPortfolio },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: `${newImages.length} image(s) added to portfolio successfully`,
            data: {
                portfolio: updatedBeautician.portfolio,
                totalImages: updatedBeautician.portfolio.length
            }
        });
    } catch (error) {
        console.error('Add portfolio images error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding portfolio images',
            error: error.message
        });
    }
};

// Delete Portfolio Image
exports.deletePortfolioImageController = async (req, res) => {
    try {
        const { id } = req.params;
        const { imageFilename } = req.body;

        if (!imageFilename) {
            return res.status(400).json({
                success: false,
                message: 'Image filename is required'
            });
        }

        const beautician = await beauticians.findById(id);

        if (!beautician) {
            return res.status(404).json({
                success: false,
                message: 'Beautician not found'
            });
        }

        // Check if image exists in portfolio
        if (!beautician.portfolio || !beautician.portfolio.includes(imageFilename)) {
            return res.status(404).json({
                success: false,
                message: 'Image not found in portfolio'
            });
        }

        // Remove image from portfolio array
        const updatedPortfolio = beautician.portfolio.filter(img => img !== imageFilename);

        // Delete file from filesystem
        const filePath = path.join(__dirname, '../uploads', imageFilename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Update beautician
        const updatedBeautician = await beauticians.findByIdAndUpdate(
            id,
            { portfolio: updatedPortfolio },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Portfolio image deleted successfully',
            data: {
                portfolio: updatedBeautician.portfolio,
                totalImages: updatedBeautician.portfolio.length
            }
        });
    } catch (error) {
        console.error('Delete portfolio image error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting portfolio image',
            error: error.message
        });
    }
};

// Get Portfolio Images
exports.getPortfolioImagesController = async (req, res) => {
    try {
        const { id } = req.params;

        const beautician = await beauticians
            .findById(id)
            .select('portfolio fullName');

        if (!beautician) {
            return res.status(404).json({
                success: false,
                message: 'Beautician not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                beauticianName: beautician.fullName,
                portfolio: beautician.portfolio || [],
                totalImages: (beautician.portfolio || []).length
            }
        });
    } catch (error) {
        console.error('Get portfolio images error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching portfolio images',
            error: error.message
        });
    }
};

// Clear All Portfolio Images
exports.clearPortfolioController = async (req, res) => {
    try {
        const { id } = req.params;

        const beautician = await beauticians.findById(id);

        if (!beautician) {
            return res.status(404).json({
                success: false,
                message: 'Beautician not found'
            });
        }

        // Delete all portfolio files from filesystem
        if (beautician.portfolio && beautician.portfolio.length > 0) {
            beautician.portfolio.forEach(filename => {
                const filePath = path.join(__dirname, '../uploads', filename);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            });
        }

        // Clear portfolio array
        const updatedBeautician = await beauticians.findByIdAndUpdate(
            id,
            { portfolio: [] },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'All portfolio images cleared successfully',
            data: {
                portfolio: updatedBeautician.portfolio,
                totalImages: 0
            }
        });
    } catch (error) {
        console.error('Clear portfolio error:', error);
        res.status(500).json({
            success: false,
            message: 'Error clearing portfolio',
            error: error.message
        });
    }
};