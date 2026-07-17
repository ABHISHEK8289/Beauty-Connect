const express = require('express');
const beauticianController = require('../controller/beauticianController');
const { upload } = require('../midddlewares/multerMiddleware');
const jwtMiddleware = require('../midddlewares/jwtMiddleware');

const router = express.Router();

// =================== PUBLIC ROUTES (No Authentication Required) ===================

/**
 * @route   POST /api/beautician/register
 * @desc    Register a new beautician with optional portfolio
 * @access  Public
 */
router.post('/api/beautician/register', 
    upload.fields([
        { name: 'profilepic', maxCount: 1 },
        { name: 'certifications', maxCount: 10 },
        { name: 'portfolio', maxCount: 20 }
    ]), 
    beauticianController.registerBeauticianController
);

/**
 * @route   POST /api/beautician/login
 * @desc    Beautician login
 * @access  Public
 */
router.post('/api/beautician/login', 
    beauticianController.beauticianLoginController
);

/**
 * @route   GET /api/beauticians/approved
 * @desc    Get all approved beauticians (with optional filters)
 * @query   ?specialty=Hair&location=Mumbai&services=Haircut&priceRange=$$&search=John
 * @access  Public
 */
router.get('/api/beauticians/approved', 
    beauticianController.getApprovedBeauticiansController
);

/**
 * @route   GET /api/beautician/:id
 * @desc    Get single beautician by ID
 * @access  Public
 */
router.get('/api/beautician/:id', 
    beauticianController.getBeauticianByIdController
);

// =================== BEAUTICIAN PROTECTED ROUTES (Authentication Required) ===================

/**
 * @route   PUT /api/beautician/profile/:id
 * @desc    Update beautician profile (self)
 * @access  Protected (Beautician)
 */
router.put('/api/beautician/profile/:id', 
    jwtMiddleware,
    upload.fields([
        { name: 'profilepic', maxCount: 1 },
        { name: 'certifications', maxCount: 10 }
    ]),
    beauticianController.updateBeauticianProfileController
);

/**
 * @route   PATCH /api/beautician/change-password/:id
 * @desc    Change beautician password
 * @access  Protected (Beautician)
 */
router.patch('/api/beautician/change-password/:id', 
    jwtMiddleware,
    beauticianController.changePasswordController
);

// =================== PORTFOLIO ROUTES (Beautician Protected) ===================

/**
 * @route   POST /api/beautician/:id/portfolio/add
 * @desc    Add images to beautician portfolio
 * @access  Protected (Beautician)
 */
router.post('/api/beautician/:id/portfolio/add',
    jwtMiddleware,
    upload.fields([
        { name: 'portfolio', maxCount: 20 }
    ]),
    beauticianController.addPortfolioImagesController
);

/**
 * @route   DELETE /api/beautician/:id/portfolio/delete
 * @desc    Delete a specific image from portfolio
 * @body    { imageFilename: "filename.jpg" }
 * @access  Protected (Beautician)
 */
router.delete('/api/beautician/:id/portfolio/delete',
    jwtMiddleware,
    beauticianController.deletePortfolioImageController
);

/**
 * @route   GET /api/beautician/:id/portfolio
 * @desc    Get all portfolio images for a beautician
 * @access  Public
 */
router.get('/api/beautician/:id/portfolio',
    beauticianController.getPortfolioImagesController
);

/**
 * @route   DELETE /api/beautician/:id/portfolio/clear
 * @desc    Clear all portfolio images
 * @access  Protected (Beautician)
 */
router.delete('/api/beautician/:id/portfolio/clear',
    jwtMiddleware,
    beauticianController.clearPortfolioController
);

// =================== ADMIN ROUTES (Authentication Required) ===================

/**
 * @route   GET /api/admin/beauticians
 * @desc    Get all beauticians (with optional filters)
 * @query   ?status=pending&specialty=Hair&location=Mumbai&search=John
 * @access  Protected (Admin)
 */
router.get('/api/admin/beauticians', 
    jwtMiddleware,
    beauticianController.getAllBeauticiansController
);

/**
 * @route   GET /api/admin/beauticians/pending
 * @desc    Get all pending beauticians
 * @access  Protected (Admin)
 */
router.get('/api/admin/beauticians/pending', 
    jwtMiddleware,
    beauticianController.getPendingBeauticiansController
);

/**
 * @route   GET /api/admin/beauticians/stats
 * @desc    Get beautician statistics
 * @access  Protected (Admin)
 */
router.get('/api/admin/beauticians/stats', 
    jwtMiddleware,
    beauticianController.getBeauticianStatsController
);

/**
 * @route   PATCH /api/admin/beautician/:id/status
 * @desc    Update beautician status (approve/reject)
 * @access  Protected (Admin)
 */
router.patch('/api/admin/beautician/:id/status', 
    jwtMiddleware,
    beauticianController.updateBeauticianStatusController
);

/**
 * @route   DELETE /api/admin/beautician/:id
 * @desc    Delete beautician (with file cleanup)
 * @access  Protected (Admin)
 */
router.delete('/api/admin/beautician/:id', 
    jwtMiddleware,
    beauticianController.deleteBeauticianController
);

// =================== ROUTE SUMMARY ===================
/*

PUBLIC ROUTES:
├── POST   /api/beautician/register          - Register new beautician
├── POST   /api/beautician/login             - Login
├── GET    /api/beauticians/approved         - Get approved beauticians (filtered)
├── GET    /api/beautician/:id               - Get single beautician
└── GET    /api/beautician/:id/portfolio     - Get portfolio images

BEAUTICIAN ROUTES (Protected):
├── PUT    /api/beautician/profile/:id       - Update own profile
├── PATCH  /api/beautician/change-password/:id - Change password
├── POST   /api/beautician/:id/portfolio/add - Add portfolio images
├── DELETE /api/beautician/:id/portfolio/delete - Delete specific portfolio image
└── DELETE /api/beautician/:id/portfolio/clear - Clear all portfolio images

ADMIN ROUTES (Protected):
├── GET    /api/admin/beauticians             - Get all beauticians (filtered)
├── GET    /api/admin/beauticians/pending     - Get pending beauticians
├── GET    /api/admin/beauticians/stats       - Get statistics
├── PATCH  /api/admin/beautician/:id/status   - Update status
└── DELETE /api/admin/beautician/:id          - Delete beautician

*/

module.exports = router;