const fs = require('fs/promises');
const path = require('path');
const cloudinary = require('../config/cloudinary');
const env = require('../config/env');

async function uploadFile(file, folder = 'sokon') {
  if (env.storage.driver === 'cloudinary') {
    const result = await cloudinary.uploader.upload(file.path, { folder, resource_type: 'image' });
    await fs.unlink(file.path).catch(() => {});
    return { url: result.secure_url, publicId: result.public_id, storage: 'cloudinary' };
  }
  const relative = path.relative(process.cwd(), file.path).replace(/\\/g, '/');
  return { url: `/${relative}`, publicId: relative, storage: 'local' };
}

async function deleteFile(fileRecord) {
  if (!fileRecord) return;
  if (fileRecord.storage === 'cloudinary' && fileRecord.publicId) {
    await cloudinary.uploader.destroy(fileRecord.publicId).catch(() => {});
    return;
  }
  if (fileRecord.publicId) await fs.unlink(path.resolve(process.cwd(), fileRecord.publicId)).catch(() => {});
}

module.exports = { uploadFile, deleteFile };
