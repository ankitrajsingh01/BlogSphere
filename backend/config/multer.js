import path from 'node:path'
import multer from 'multer'

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
])
const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

const ALLOWED_PDF_MIMES = new Set(['application/pdf'])
const ALLOWED_PDF_EXTS = new Set(['.pdf'])

const storage = multer.memoryStorage()

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase()
  const mime = (file.mimetype || '').toLowerCase()

  if (file.fieldname === 'coverImage' || file.fieldname === 'images') {
    if (ALLOWED_IMAGE_MIMES.has(mime) && ALLOWED_IMAGE_EXTS.has(ext)) {
      return cb(null, true)
    }
    const err = new Error(
      `Unsupported image format for "${file.originalname}". Allowed formats: JPG, JPEG, PNG, WEBP, GIF.`
    )
    err.statusCode = 400
    return cb(err, false)
  }

  if (file.fieldname === 'attachments') {
    if (ALLOWED_PDF_MIMES.has(mime) && ALLOWED_PDF_EXTS.has(ext)) {
      return cb(null, true)
    }
    const err = new Error(
      `Unsupported attachment format for "${file.originalname}". Only PDF files are allowed.`
    )
    err.statusCode = 400
    return cb(err, false)
  }

  const err = new Error(`Unexpected file field "${file.fieldname}".`)
  err.statusCode = 400
  return cb(err, false)
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_PDF_SIZE_BYTES,
    files: 11,
  },
})

const blogFieldsMiddleware = upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'images', maxCount: 5 },
  { name: 'attachments', maxCount: 5 },
])

/**
 * Reusable Multer middleware for blog cover image, gallery images, and PDF attachments.
 * Validates per-field size limits and returns clean 400 JSON errors.
 */
export const uploadBlogFiles = (req, res, next) => {
  blogFieldsMiddleware(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            message: 'File too large. Maximum allowed size is 10MB for PDFs and 5MB for images.',
          })
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            message: `Too many files or unexpected field "${err.field}".`,
          })
        }
        return res.status(400).json({ message: err.message })
      }

      return res.status(err.statusCode || 400).json({
        message: err.message || 'Invalid file upload request.',
      })
    }

    // Enforce stricter 5MB cap specifically for image fields
    const imageFiles = [
      ...(req.files?.coverImage || []),
      ...(req.files?.images || []),
    ]
    const oversizedImage = imageFiles.find((file) => file.size > MAX_IMAGE_SIZE_BYTES)
    if (oversizedImage) {
      return res.status(400).json({
        message: `Image "${oversizedImage.originalname}" exceeds the 5MB size limit.`,
      })
    }

    return next()
  })
}

export default upload
