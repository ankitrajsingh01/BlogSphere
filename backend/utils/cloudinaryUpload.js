import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js'

/**
 * Upload a Multer memory buffer to Cloudinary.
 * @param {Buffer} fileBuffer
 * @param {{ folder?: string, resourceType?: 'image' | 'raw' | 'auto', originalName?: string }} options
 * @returns {Promise<{ secure_url: string, public_id: string, resourceType: string, bytes: number, format: string }>}
 */
export const uploadBufferToCloudinary = (fileBuffer, options = {}) => {
  if (!isCloudinaryConfigured()) {
    return Promise.reject(
      new Error('Cloudinary credentials are not configured in environment variables')
    )
  }

  if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
    return Promise.reject(new Error('Invalid or empty file buffer provided for upload'))
  }

  const {
    folder = 'blogsphere',
    resourceType = 'image',
    originalName = '',
  } = options

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: resourceType,
    }

    // Preserve readable filename & .pdf extension for raw document uploads
    if (resourceType === 'raw' && originalName) {
      const sanitizedBase = originalName
        .replace(/\.[^/.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 60)
      uploadOptions.public_id = `${Date.now()}-${sanitizedBase || 'attachment'}.pdf`
    }

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error || !result) {
        if (error?.http_code === 403) {
          return reject(
            new Error(
              'Cloudinary upload forbidden (403): Your Cloudinary API key lacks upload/create permissions. Update the key permissions in Cloudinary Console → Settings → Access Keys.'
            )
          )
        }
        return reject(
          new Error(error?.message || 'Cloudinary upload failed unexpectedly')
        )
      }

      return resolve({
        secure_url: result.secure_url,
        public_id: result.public_id,
        resourceType: result.resource_type || resourceType,
        bytes: result.bytes || 0,
        format: result.format || '',
      })
    })

    stream.end(fileBuffer)
  })
}

/**
 * Delete a single asset from Cloudinary by public_id.
 */
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId || !isCloudinaryConfigured()) {
    return { result: 'skipped', publicId }
  }

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  })
  return { ...result, publicId }
}

/**
 * Best-effort cleanup of multiple Cloudinary assets without aborting remaining deletions.
 * @param {Array<{ publicId: string, resourceType?: 'image' | 'raw' }>} assets
 */
export const deleteManyFromCloudinary = async (assets = []) => {
  const validAssets = assets.filter((item) => item && item.publicId)
  if (validAssets.length === 0 || !isCloudinaryConfigured()) {
    return { deleted: [], failed: [] }
  }

  const results = await Promise.allSettled(
    validAssets.map((asset) =>
      deleteFromCloudinary(asset.publicId, asset.resourceType || 'image')
    )
  )

  const deleted = []
  const failed = []

  results.forEach((outcome, index) => {
    const asset = validAssets[index]
    if (outcome.status === 'fulfilled') {
      deleted.push(asset.publicId)
    } else {
      failed.push({
        publicId: asset.publicId,
        resourceType: asset.resourceType || 'image',
        error: outcome.reason?.message || 'Deletion failed',
      })
    }
  })

  if (failed.length > 0) {
    console.error('Cloudinary cleanup partial failure:', failed)
  }

  return { deleted, failed }
}

/**
 * Generates a signed Cloudinary download URL so raw PDFs bypass account ACL delivery restrictions.
 */
export const getSignedAttachmentDownloadUrl = (publicId, { attachment = false } = {}) => {
  if (!publicId || !isCloudinaryConfigured()) return ''
  return cloudinary.utils.private_download_url(publicId, '', {
    resource_type: 'raw',
    type: 'upload',
    attachment,
  })
}
