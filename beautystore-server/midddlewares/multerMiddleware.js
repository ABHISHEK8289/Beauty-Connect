const multer = require('multer');
const path = require('path');
const { uploadRoot } = require('../config/uploadPaths');

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadRoot);
    },
    filename: (req, file, cb) => {
        // Create unique filename: timestamp-randomnumber-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

// File filter function
const fileFilter = (req, file, cb) => {
    // Allowed file types
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only images (jpeg, jpg, png) and PDF files are allowed!'));
    }
};

// Create multer upload instance
const upload = multer({ 
    storage: storage,
    limits: { 
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: fileFilter
});

// Export different upload configurations
module.exports = {
    // For single file upload
    uploadSingle: (fieldName) => upload.single(fieldName),
    
    // For multiple files from single field
    uploadArray: (fieldName, maxCount) => upload.array(fieldName, maxCount),
    
    // For multiple fields with different names
    uploadFields: (fields) => upload.fields(fields),
    
    // For beautician registration (portfolio + certifications)
    uploadBeauticianFiles: upload.fields([
        { name: 'profilepic', maxCount: 1 },
        { name: 'certifications', maxCount: 10 },
    ]),
    
    // For product uploads
    uploadProductFiles: upload.fields([
        { name: 'productImage', maxCount: 5 },
        { name: 'productDocument', maxCount: 3 }
    ]),
    
    // Raw multer instance for custom configurations
    upload: upload
};
