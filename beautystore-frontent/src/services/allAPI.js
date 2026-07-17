import commonAPI from "./commonAPI"
import serverURL from "./serverURL"
import axios from 'axios';



// register API
export const registerAPI = async (userDetails)=>{
   return await commonAPI("POST",`${serverURL}/register`,userDetails)
}
// login api
export const loginAPI = async (userDetails)=>{
   return await commonAPI("POST",`${serverURL}/login`,userDetails)
}
// google login
export const googleLoginAPI = async (userDetails)=>{
   return await commonAPI("POST",`${serverURL}/google/sign-in`,userDetails)
}




// =================== BEAUTICIAN APIs ===================

// =================== PUBLIC BEAUTICIAN APIs (No Authentication) ===================

/**
 * Register a new beautician with profile, certifications, and portfolio
 * @param {FormData} formData - Form data including all beautician details and files
 * @returns {Promise} Response from server
 */
export const registerBeauticiansAPI = async (formData) => {
    try {
        const response = await fetch(`${serverURL}/api/beautician/register`, {
            method: 'POST',
            body: formData
        });
        return response;
    } catch (error) {
        console.error('Register Beautician API Error:', error);
        throw error;
    }
};

/**
 * Login beautician and receive JWT token
 * @param {Object} credentials - { email, password }
 * @returns {Promise} Response with token and beautician data
 */
export const loginBeauticianAPI = async (credentials) => {
    try {
        return await commonAPI("POST", `${serverURL}/api/beautician/login`, credentials);
    } catch (error) {
        console.error('Login Beautician API Error:', error);
        throw error;
    }
};

/**
 * Get all approved beauticians with optional filters (Public access)
 * @param {Object} filters - Optional: { specialty, location, services, priceRange, search }
 * @returns {Promise} List of approved beauticians
 */
export const getApprovedBeauticiansAPI = async (filters = {}) => {
    try {
        const queryParams = new URLSearchParams();
        
        if (filters.specialty) queryParams.append('specialty', filters.specialty);
        if (filters.location) queryParams.append('location', filters.location);
        if (filters.services) queryParams.append('services', filters.services);
        if (filters.priceRange) queryParams.append('priceRange', filters.priceRange);
        if (filters.search) queryParams.append('search', filters.search);
        
        const queryString = queryParams.toString();
        const url = queryString 
            ? `${serverURL}/api/beauticians/approved?${queryString}`
            : `${serverURL}/api/beauticians/approved`;
        
        return await commonAPI("GET", url);
    } catch (error) {
        console.error('Get Approved Beauticians API Error:', error);
        throw error;
    }
};

/**
 * Get single beautician details by ID (Public access)
 * @param {string} id - Beautician ID
 * @returns {Promise} Beautician details
 */
export const getBeauticianByIdAPI = async (id) => {
    try {
        return await commonAPI("GET", `${serverURL}/api/beautician/${id}`);
    } catch (error) {
        console.error('Get Beautician By ID API Error:', error);
        throw error;
    }
};

/**
 * Get beautician portfolio images (Public access - no auth required)
 * @param {string} id - Beautician ID
 * @returns {Promise} Portfolio images array
 */
export const getPortfolioImagesAPI = async (id) => {
    try {
        return await commonAPI("GET", `${serverURL}/api/beautician/${id}/portfolio`);
    } catch (error) {
        console.error('Get Portfolio Images API Error:', error);
        throw error;
    }
};

// =================== BEAUTICIAN PROTECTED APIs (Authentication Required) ===================

/**
 * Update beautician profile (self update only)
 * @param {string} id - Beautician ID
 * @param {FormData} formData - Updated profile data with optional files
 * @param {Object} reqHeader - Authorization header with JWT token
 * @returns {Promise} Updated beautician data
 */
export const updateBeauticianProfileAPI = async (id, formData, reqHeader) => {
    try {
        const response = await fetch(`${serverURL}/api/beautician/profile/${id}`, {
            method: 'PUT',
            headers: {
                ...reqHeader
            },
            body: formData
        });
        return response;
    } catch (error) {
        console.error('Update Beautician Profile API Error:', error);
        throw error;
    }
};

/**
 * Change beautician password
 * @param {string} id - Beautician ID
 * @param {Object} passwords - { currentPassword, newPassword }
 * @param {Object} reqHeader - Authorization header with JWT token
 * @returns {Promise} Success message
 */
export const changeBeauticianPasswordAPI = async (id, passwords, reqHeader) => {
    try {
        return await commonAPI("PATCH", `${serverURL}/api/beautician/change-password/${id}`, passwords, reqHeader);
    } catch (error) {
        console.error('Change Password API Error:', error);
        throw error;
    }
};

// =================== PORTFOLIO MANAGEMENT APIs (Beautician Protected) ===================

/**
 * Add images to beautician portfolio (max 20 total images)
 * @param {string} id - Beautician ID
 * @param {FormData} formData - Form data containing portfolio images
 * @param {Object} reqHeader - Authorization header with JWT token
 * @returns {Promise} Updated portfolio data with total image count
 */
export const addPortfolioImagesAPI = async (id, formData, reqHeader) => {
    try {
        const response = await fetch(`${serverURL}/api/beautician/${id}/portfolio/add`, {
            method: 'POST',
            headers: {
                ...reqHeader
            },
            body: formData
        });
        return response;
    } catch (error) {
        console.error('Add Portfolio Images API Error:', error);
        throw error;
    }
};

/**
 * Delete a specific image from beautician portfolio
 * @param {string} id - Beautician ID
 * @param {string} imageFilename - Filename of the image to delete
 * @param {Object} reqHeader - Authorization header with JWT token
 * @returns {Promise} Updated portfolio data
 */
export const deletePortfolioImageAPI = async (id, imageFilename, reqHeader) => {
    try {
        return await commonAPI("DELETE", `${serverURL}/api/beautician/${id}/portfolio/delete`, { imageFilename }, reqHeader);
    } catch (error) {
        console.error('Delete Portfolio Image API Error:', error);
        throw error;
    }
};

/**
 * Clear all portfolio images for beautician
 * @param {string} id - Beautician ID
 * @param {Object} reqHeader - Authorization header with JWT token
 * @returns {Promise} Success message
 */
export const clearPortfolioAPI = async (id, reqHeader) => {
    try {
        return await commonAPI("DELETE", `${serverURL}/api/beautician/${id}/portfolio/clear`, {}, reqHeader);
    } catch (error) {
        console.error('Clear Portfolio API Error:', error);
        throw error;
    }
};

// =================== ADMIN BEAUTICIAN APIs (Admin Authentication Required) ===================

/**
 * Get all beauticians with optional filters (Admin only)
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @param {Object} filters - Optional: { status, specialty, location, search }
 * @returns {Promise} List of all beauticians
 */
export const getAllBeauticiansAPI = async (reqHeader, filters = {}) => {
    try {
        const queryParams = new URLSearchParams();
        
        if (filters.status) queryParams.append('status', filters.status);
        if (filters.specialty) queryParams.append('specialty', filters.specialty);
        if (filters.location) queryParams.append('location', filters.location);
        if (filters.search) queryParams.append('search', filters.search);
        
        const queryString = queryParams.toString();
        const url = queryString 
            ? `${serverURL}/api/admin/beauticians?${queryString}`
            : `${serverURL}/api/admin/beauticians`;
        
        return await commonAPI("GET", url, "", reqHeader);
    } catch (error) {
        console.error('Get All Beauticians API Error:', error);
        throw error;
    }
};

/**
 * Get all pending beautician applications (Admin only)
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} List of pending beauticians
 */
export const getPendingBeauticiansAPI = async (reqHeader) => {
    try {
        return await commonAPI("GET", `${serverURL}/api/admin/beauticians/pending`, "", reqHeader);
    } catch (error) {
        console.error('Get Pending Beauticians API Error:', error);
        throw error;
    }
};

/**
 * Get beautician statistics and analytics (Admin only)
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} Statistics data (total, approved, pending, rejected, by specialty, by location)
 */
export const getBeauticianStatsAPI = async (reqHeader) => {
    try {
        return await commonAPI("GET", `${serverURL}/api/admin/beauticians/stats`, "", reqHeader);
    } catch (error) {
        console.error('Get Beautician Stats API Error:', error);
        throw error;
    }
};

/**
 * Update beautician status - Approve/Reject/Pending (Admin only)
 * @param {string} id - Beautician ID
 * @param {string} status - New status: 'approved', 'rejected', or 'pending'
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} Updated beautician data
 */
export const updateBeauticianStatusAPI = async (id, status, reqHeader) => {
    try {
        return await commonAPI("PATCH", `${serverURL}/api/admin/beautician/${id}/status`, { status }, reqHeader);
    } catch (error) {
        console.error('Update Beautician Status API Error:', error);
        throw error;
    }
};

/**
 * Delete beautician permanently (Admin only)
 * Deletes beautician account and all associated files (profile pic, certifications, portfolio)
 * @param {string} id - Beautician ID
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} Success message
 */
export const deleteBeauticianAPI = async (id, reqHeader) => {
    try {
        return await commonAPI("DELETE", `${serverURL}/api/admin/beautician/${id}`, {}, reqHeader);
    } catch (error) {
        console.error('Delete Beautician API Error:', error);
        throw error;
    }
};

// =================== HELPER FUNCTIONS ===================

/**
 * Get beauticians filtered by specialty
 * @param {string} specialty - Specialty to filter (e.g., 'Hair Stylist', 'Makeup Artist')
 * @returns {Promise} List of beauticians with matching specialty
 */
export const getBeauticiansBySpecialtyAPI = async (specialty) => {
    try {
        return await getApprovedBeauticiansAPI({ specialty });
    } catch (error) {
        console.error('Get Beauticians By Specialty API Error:', error);
        throw error;
    }
};

/**
 * Get beauticians filtered by location
 * @param {string} location - Location to filter (e.g., 'Mumbai', 'Delhi')
 * @returns {Promise} List of beauticians in that location
 */
export const getBeauticiansByLocationAPI = async (location) => {
    try {
        return await getApprovedBeauticiansAPI({ location });
    } catch (error) {
        console.error('Get Beauticians By Location API Error:', error);
        throw error;
    }
};

/**
 * Search beauticians by name, bio, or specialty
 * @param {string} searchTerm - Search term
 * @returns {Promise} List of matching beauticians
 */
export const searchBeauticiansAPI = async (searchTerm) => {
    try {
        return await getApprovedBeauticiansAPI({ search: searchTerm });
    } catch (error) {
        console.error('Search Beauticians API Error:', error);
        throw error;
    }
};


// =================== BEAUTY PRODUCT APIs ===================

/**
 * Create a new beauty product
 * @param {FormData} formData - Form data including product details and image
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} Created product data
 */
export const createProductAPI = async (formData, reqHeader) => {
    try {
        const response = await fetch(`${serverURL}/api/products`, {
            method: 'POST',
            headers: {
                'Authorization': reqHeader.Authorization
            },
            body: formData
        });
        return response;
    } catch (error) {
        console.error('Create Product API Error:', error);
        throw error;
    }
};

/**
 * Get all beauty products (Public access)
 * @param {Object} filters - Optional: { category, minPrice, maxPrice, search, sort }
 * @returns {Promise} List of all products
 */
export const getAllProductsAPI = async (filters = {}) => {
    try {
        const queryParams = new URLSearchParams();
        
        if (filters.category) queryParams.append('category', filters.category);
        if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
        if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
        if (filters.search) queryParams.append('search', filters.search);
        if (filters.sort) queryParams.append('sort', filters.sort);
        
        const queryString = queryParams.toString();
        const url = queryString 
            ? `${serverURL}/api/products?${queryString}`
            : `${serverURL}/api/products`;
        
        return await commonAPI("GET", url);
    } catch (error) {
        console.error('Get All Products API Error:', error);
        throw error;
    }
};

/**
 * Get single product by ID (Public access)
 * @param {string} id - Product ID
 * @returns {Promise} Product details
 */
export const getProductByIdAPI = async (id) => {
    try {
        return await commonAPI("GET", `${serverURL}/api/products/${id}`);
    } catch (error) {
        console.error('Get Product By ID API Error:', error);
        throw error;
    }
};

/**
 * Update product (Admin only)
 * @param {string} id - Product ID
 * @param {FormData} formData - Updated product data
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} Updated product data
 */
export const updateProductAPI = async (id, formData, reqHeader) => {
    try {
        const response = await fetch(`${serverURL}/api/products/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': reqHeader.Authorization
            },
            body: formData
        });
        return response;
    } catch (error) {
        console.error('Update Product API Error:', error);
        throw error;
    }
};

/**
 * Delete product (Admin only)
 * @param {string} id - Product ID
 * @param {Object} reqHeader - Authorization header with admin JWT token
 * @returns {Promise} Success message
 */
export const deleteProductAPI = async (id, reqHeader) => {
    try {
        return await commonAPI("DELETE", `${serverURL}/api/products/${id}`, {}, reqHeader);
    } catch (error) {
        console.error('Delete Product API Error:', error);
        throw error;
    }
};



// =================== USAGE EXAMPLES ===================

/*

// ============ REGISTRATION EXAMPLE ============
const formData = new FormData();

// Append beautician data
formData.append('data', JSON.stringify({
    fullName: 'Jane Smith',
    email: 'jane@example.com',
    password: 'securePass123',
    phone: '9876543210',
    location: 'Mumbai',
    specialty: 'Makeup Artist',
    experience: '5 years',
    bio: 'Professional makeup artist specializing in bridal and party makeup',
    services: ['Bridal Makeup', 'Party Makeup', 'HD Makeup', 'Airbrush Makeup'],
    priceRange: '$$$',
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Friday', 'Saturday']
}));

// Append files
formData.append('profilepic', profilePictureFile);
formData.append('certifications', certificate1File);
formData.append('certifications', certificate2File);
formData.append('portfolio', portfolioImage1);
formData.append('portfolio', portfolioImage2);
formData.append('portfolio', portfolioImage3);

// Submit registration
const registerResponse = await registerBeauticiansAPI(formData);
const registerResult = await registerResponse.json();

if (registerResult.success) {
    console.log('Registration successful!');
    console.log('Application ID:', registerResult.data.id);
}

// ============ LOGIN EXAMPLE ============
const loginResponse = await loginBeauticianAPI({
    email: 'jane@example.com',
    password: 'securePass123'
});

const { token, beautician } = loginResponse.data;
console.log('Login successful! Token:', token);

// Setup authorization header
const reqHeader = {
    "Authorization": `Bearer ${token}`
};

// ============ BROWSE BEAUTICIANS EXAMPLE ============
// Get all approved beauticians
const allBeauticians = await getApprovedBeauticiansAPI();

// Get beauticians with filters
const filteredBeauticians = await getApprovedBeauticiansAPI({
    specialty: 'Makeup Artist',
    location: 'Mumbai',
    priceRange: '$$$',
    search: 'bridal'
});

// ============ VIEW BEAUTICIAN DETAILS ============
const beauticianDetails = await getBeauticianByIdAPI('beautician_id_here');
console.log('Beautician:', beauticianDetails.data);

// View portfolio (public - no auth needed)
const portfolio = await getPortfolioImagesAPI('beautician_id_here');
console.log('Portfolio images:', portfolio.data.portfolio);
console.log('Total images:', portfolio.data.totalImages);

// ============ UPDATE PROFILE EXAMPLE ============
const updateFormData = new FormData();
updateFormData.append('bio', 'Updated professional bio with new achievements');
updateFormData.append('priceRange', '$$$$');
updateFormData.append('availability', JSON.stringify(['Monday', 'Wednesday', 'Friday']));
updateFormData.append('services', JSON.stringify(['Bridal Makeup', 'Party Makeup', 'Fashion Makeup']));

// Update with new profile picture
updateFormData.append('profilepic', newProfilePictureFile);

const updateResponse = await updateBeauticianProfileAPI(
    beautician._id,
    updateFormData,
    reqHeader
);
const updateResult = await updateResponse.json();

if (updateResult.success) {
    console.log('Profile updated successfully!');
}

// ============ CHANGE PASSWORD EXAMPLE ============
const passwordResponse = await changeBeauticianPasswordAPI(
    beautician._id,
    {
        currentPassword: 'securePass123',
        newPassword: 'newSecurePass456'
    },
    reqHeader
);

if (passwordResponse.data.success) {
    console.log('Password changed successfully!');
}

// ============ PORTFOLIO MANAGEMENT EXAMPLES ============

// Add portfolio images
const portfolioFormData = new FormData();
portfolioFormData.append('portfolio', newPortfolioImage1);
portfolioFormData.append('portfolio', newPortfolioImage2);
portfolioFormData.append('portfolio', newPortfolioImage3);

const addPortfolioResponse = await addPortfolioImagesAPI(
    beautician._id,
    portfolioFormData,
    reqHeader
);
const addPortfolioResult = await addPortfolioResponse.json();

console.log(`${addPortfolioResult.data.totalImages} total images in portfolio`);

// Delete specific portfolio image
await deletePortfolioImageAPI(
    beautician._id,
    'portfolio-image-filename.jpg',
    reqHeader
);

// Clear all portfolio images
await clearPortfolioAPI(beautician._id, reqHeader);

// ============ ADMIN OPERATIONS EXAMPLES ============

// Get all beauticians (admin)
const allBeauticiansAdmin = await getAllBeauticiansAPI(adminReqHeader, {
    status: 'pending',
    search: 'makeup'
});

// Get pending applications
const pendingApplications = await getPendingBeauticiansAPI(adminReqHeader);
console.log(`${pendingApplications.data.count} pending applications`);

// Get statistics
const stats = await getBeauticianStatsAPI(adminReqHeader);
console.log('Total beauticians:', stats.data.total);
console.log('Approved:', stats.data.approved);
console.log('Pending:', stats.data.pending);
console.log('By specialty:', stats.data.bySpecialty);

// Approve beautician
await updateBeauticianStatusAPI(
    'beautician_id_here',
    'approved',
    adminReqHeader
);

// Reject beautician
await updateBeauticianStatusAPI(
    'beautician_id_here',
    'rejected',
    adminReqHeader
);

// Delete beautician
await deleteBeauticianAPI('beautician_id_here', adminReqHeader);

// ============ HELPER FUNCTIONS EXAMPLES ============

// Get hair stylists
const hairStylists = await getBeauticiansBySpecialtyAPI('Hair Stylist');

// Get beauticians in specific location
const mumbaiBeauticians = await getBeauticiansByLocationAPI('Mumbai');

// Search beauticians
const searchResults = await searchBeauticiansAPI('bridal makeup');

*/

// =================== API SUMMARY ===================

/*

📋 BEAUTICIAN API SUMMARY

PUBLIC APIs (No Authentication Required):
✅ registerBeauticiansAPI(formData)                    - Register new beautician
✅ loginBeauticianAPI(credentials)                     - Login and get JWT token
✅ getApprovedBeauticiansAPI(filters)                  - Browse approved beauticians
✅ getBeauticianByIdAPI(id)                            - View beautician details
✅ getPortfolioImagesAPI(id)                           - View beautician portfolio

BEAUTICIAN PROTECTED APIs (JWT Token Required):
✅ updateBeauticianProfileAPI(id, formData, reqHeader)  - Update own profile
✅ changeBeauticianPasswordAPI(id, passwords, reqHeader) - Change password

PORTFOLIO MANAGEMENT APIs (JWT Token Required):
✅ addPortfolioImagesAPI(id, formData, reqHeader)      - Add portfolio images
✅ deletePortfolioImageAPI(id, imageFilename, reqHeader) - Delete specific image
✅ clearPortfolioAPI(id, reqHeader)                    - Clear all portfolio images

ADMIN APIs (Admin JWT Token Required):
✅ getAllBeauticiansAPI(reqHeader, filters)            - Get all beauticians
✅ getPendingBeauticiansAPI(reqHeader)                 - Get pending applications
✅ getBeauticianStatsAPI(reqHeader)                    - Get statistics
✅ updateBeauticianStatusAPI(id, status, reqHeader)    - Approve/Reject beautician
✅ deleteBeauticianAPI(id, reqHeader)                  - Delete beautician

HELPER FUNCTIONS:
✅ getBeauticiansBySpecialtyAPI(specialty)             - Filter by specialty
✅ getBeauticiansByLocationAPI(location)               - Filter by location
✅ searchBeauticiansAPI(searchTerm)                    - Search beauticians

TOTAL APIs: 18

*/