import { deleteManyFromCloudinary, uploadBufferToCloudinary } from './cloudinaryUpload.js'
import { parseIdArray } from './blogHelpers.js'

const filterRemovedAssets = (items, rawIdsToRemove, resourceType, assetsToDelete) => {
  const idsToRemove = new Set(parseIdArray(rawIdsToRemove))
  if (idsToRemove.size === 0) return items

  return items.filter((item) => {
    if (idsToRemove.has(item.publicId)) {
      assetsToDelete.push({ publicId: item.publicId, resourceType })
      return false
    }
    return true
  })
}

/**
 * Upload Multer files from req.files to Cloudinary and track uploaded assets for rollback safety.
 */
export const uploadIncomingBlogFiles = async (files = {}) => {
  const uploadedTracker = []
  const result = {
    coverImage: null,
    images: [],
    attachments: [],
    uploadedTracker,
  }

  try {
    const coverFile = files?.coverImage?.[0]
    if (coverFile) {
      const uploadedCover = await uploadBufferToCloudinary(coverFile.buffer, {
        folder: 'blogsphere/covers',
        resourceType: 'image',
        originalName: coverFile.originalname,
      })
      uploadedTracker.push({ publicId: uploadedCover.public_id, resourceType: 'image' })
      result.coverImage = {
        url: uploadedCover.secure_url,
        publicId: uploadedCover.public_id,
      }
    }

    const galleryFiles = files?.images || []
    if (galleryFiles.length > 0) {
      result.images = await Promise.all(
        galleryFiles.map(async (file) => {
          const uploaded = await uploadBufferToCloudinary(file.buffer, {
            folder: 'blogsphere/images',
            resourceType: 'image',
            originalName: file.originalname,
          })
          uploadedTracker.push({ publicId: uploaded.public_id, resourceType: 'image' })
          return {
            url: uploaded.secure_url,
            publicId: uploaded.public_id,
            originalName: file.originalname,
          }
        })
      )
    }

    const attachmentFiles = files?.attachments || []
    if (attachmentFiles.length > 0) {
      result.attachments = await Promise.all(
        attachmentFiles.map(async (file) => {
          const uploaded = await uploadBufferToCloudinary(file.buffer, {
            folder: 'blogsphere/attachments',
            resourceType: 'raw',
            originalName: file.originalname,
          })
          uploadedTracker.push({ publicId: uploaded.public_id, resourceType: 'raw' })
          return {
            url: uploaded.secure_url,
            publicId: uploaded.public_id,
            fileType: file.mimetype || 'application/pdf',
            originalName: file.originalname,
            size: file.size || uploaded.bytes || 0,
          }
        })
      )
    }

    return result
  } catch (error) {
    if (uploadedTracker.length > 0) {
      await deleteManyFromCloudinary(uploadedTracker)
    }
    throw error
  }
}

/**
 * Apply cover, gallery, and attachment updates to a blog document and return old assets to delete after save.
 */
export const applyBlogMediaUpdates = (blog, body = {}, uploaded = {}) => {
  const { image, removeCoverImage, removeImagePublicIds, removeAttachmentPublicIds } = body
  const assetsToDeleteAfterSave = []

  const queueCoverDeletion = () => {
    if (blog.imagePublicId) {
      assetsToDeleteAfterSave.push({ publicId: blog.imagePublicId, resourceType: 'image' })
    }
  }

  if (uploaded.coverImage) {
    queueCoverDeletion()
    blog.image = uploaded.coverImage.url
    blog.imagePublicId = uploaded.coverImage.publicId
  } else if (removeCoverImage === 'true' || removeCoverImage === true) {
    queueCoverDeletion()
    blog.image = ''
    blog.imagePublicId = ''
  } else if (image !== undefined && image !== blog.image) {
    queueCoverDeletion()
    blog.imagePublicId = ''
    blog.image = image
  }

  blog.images = filterRemovedAssets(blog.images, removeImagePublicIds, 'image', assetsToDeleteAfterSave)
  if (uploaded.images?.length > 0) {
    blog.images.push(...uploaded.images)
  }

  blog.attachments = filterRemovedAssets(
    blog.attachments,
    removeAttachmentPublicIds,
    'raw',
    assetsToDeleteAfterSave
  )
  if (uploaded.attachments?.length > 0) {
    blog.attachments.push(...uploaded.attachments)
  }

  return assetsToDeleteAfterSave
}

export const collectBlogAssets = (blog) => {
  const assets = []
  if (blog.imagePublicId) {
    assets.push({ publicId: blog.imagePublicId, resourceType: 'image' })
  }
  for (const img of blog.images || []) {
    if (img.publicId) assets.push({ publicId: img.publicId, resourceType: 'image' })
  }
  for (const att of blog.attachments || []) {
    if (att.publicId) assets.push({ publicId: att.publicId, resourceType: 'raw' })
  }
  return assets
}
