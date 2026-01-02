// StorageService.js - handles cloudinary or local file storage based on STORAGE_MODE
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import fs from 'fs';

const mode = process.env.STORAGE_MODE || 'local';

if (mode === 'cloudinary') {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

// Multer disk storage ensures files are written to uploads/ so we have a file path (compatible with Multer 2.x)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || '') || '';
    cb(null, unique + ext);
  }
});
const upload = multer({ storage });

class StorageService {
  middleware() { // returns multer middleware for 'documents'
    return upload.array('documents');
  }

  async processFiles(files = []) {
    if (!files.length) return [];
    if (mode === 'cloudinary') {
      const results = [];
      for (const file of files) {
        // For Multer 2.x, ensure we resolve absolute path to uploaded temp file
        const localPath = file.path || path.join(file.destination || 'uploads', file.filename);
        const res = await cloudinary.uploader.upload(localPath, { resource_type: 'auto' });
        results.push({ public_id: res.public_id, url: res.secure_url, resource_type: res.resource_type, uploadedAt: new Date() });
        // remove temp local file
        fs.unlink(localPath, () => {});
      }
      return results;
    } else {
      return files.map(f => ({
        path: f.path || path.join(f.destination || 'uploads', f.filename),
        originalname: f.originalname,
        uploadedAt: new Date()
      }));
    }
  }
}

export const storageService = new StorageService();
