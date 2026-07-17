const path = require('path');
const os = require('os');

const uploadRoot = process.env.VERCEL
  ? path.join(os.tmpdir(), 'uploads')
  : path.join(__dirname, '..', 'uploads');

const productUploadRoot = path.join(uploadRoot, 'products');

module.exports = {
  uploadRoot,
  productUploadRoot
};
