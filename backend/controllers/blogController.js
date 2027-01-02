import { Readable } from 'stream'
import Blog from '../models/Blog.js'
import Comment from '../models/Comment.js'
import User from '../models/User.js'
import {
  deleteManyFromCloudinary,
  getSignedAttachmentDownloadUrl,
} from '../utils/cloudinaryUpload.js'
import {
  PUBLIC_AUTHOR_FIELDS,
  canManageBlog,
  findBlogByIdOrSendError,
  isValidObjectId,
  normalizeContent,
} from '../utils/blogHelpers.js'
import {
  applyBlogMediaUpdates,
  collectBlogAssets,
  uploadIncomingBlogFiles,
} from '../utils/blogMedia.js'
import { fetchStructuredComments } from './commentController.js'

export const getAllBlogs = async (req, res) => {
  try {
    const { category, q, sort } = req.query
    const filter = { status: 'published' }

    if (category && category !== 'All') {
      const escaped = String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      filter.category = new RegExp(`^${escaped}$`, 'i')
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i')
      filter.$or = [{ title: regex }, { summary: regex }, { category: regex }]
    }

    const sortOption = sort === 'popular' ? { views: -1, createdAt: -1 } : { createdAt: -1 }
    const blogs = await Blog.find(filter)
      .populate('author', PUBLIC_AUTHOR_FIELDS)
      .sort(sortOption)

    return res.status(200).json(blogs)
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch blogs' })
  }
}

export const getBlogById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid blog ID' })
    }

    const existingBlog = await Blog.findById(req.params.id).select('status author')
    if (!existingBlog) {
      return res.status(404).json({ message: 'Blog not found' })
    }

    if (
      existingBlog.status !== 'published' &&
      (!req.user || !canManageBlog(existingBlog, req.user))
    ) {
      return res.status(404).json({ message: 'Blog not found' })
    }

    const query =
      existingBlog.status === 'published'
        ? Blog.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
        : Blog.findById(req.params.id)

    const [blog, commentData] = await Promise.all([
      query.populate('author', PUBLIC_AUTHOR_FIELDS),
      fetchStructuredComments(req.params.id),
    ])

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' })
    }

    const blogObj = blog.toObject()
    blogObj.comments = commentData.comments
    blogObj.commentsCount = commentData.totalCount

    return res.status(200).json(blogObj)
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch blog' })
  }
}

export const streamBlogAttachment = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid blog ID' })
    }

    const index = Number.parseInt(req.params.index, 10)
    if (!Number.isInteger(index) || index < 0) {
      return res.status(400).json({ message: 'Invalid attachment index' })
    }

    const blog = await Blog.findById(req.params.id).select('attachments')
    const att = blog?.attachments?.[index]
    if (!att) {
      return res.status(404).json({ message: 'Attachment not found' })
    }

    const isDownload = req.query.download === '1'
    const fetchUrl =
      (att.publicId && getSignedAttachmentDownloadUrl(att.publicId, { attachment: isDownload })) ||
      att.url

    const upstreamRes = await fetch(fetchUrl)
    if (!upstreamRes.ok || !upstreamRes.body) {
      return res.status(502).json({
        message: `Failed to fetch PDF attachment (upstream status ${upstreamRes.status})`,
      })
    }

    const safeFilename = String(att.originalName || 'attachment.pdf').replace(/["\r\n]/g, '_')
    res.setHeader('Content-Type', att.fileType || 'application/pdf')
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${safeFilename}"`
    )

    return Readable.fromWeb(upstreamRes.body).pipe(res)
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load PDF attachment' })
  }
}

export const createBlog = async (req, res) => {
  let uploadedTracker = []
  try {
    const { title, category, summary, content, image, status } = req.body || {}
    const normalizedContent = normalizeContent(content)

    if (!title || !summary || normalizedContent.length === 0) {
      return res.status(400).json({ message: 'Title, summary, and content are required' })
    }

    const uploaded = await uploadIncomingBlogFiles(req.files)
    uploadedTracker = uploaded.uploadedTracker

    const blog = await Blog.create({
      title: String(title).trim(),
      category: String(category || '').trim() || 'Technology',
      summary: String(summary).trim(),
      content: normalizedContent,
      image: uploaded.coverImage ? uploaded.coverImage.url : image || '',
      imagePublicId: uploaded.coverImage ? uploaded.coverImage.publicId : '',
      images: uploaded.images,
      attachments: uploaded.attachments,
      author: req.user.id,
      status: status || 'draft',
    })

    await blog.populate('author', PUBLIC_AUTHOR_FIELDS)

    return res.status(201).json(blog)
  } catch (error) {
    // Clean up Cloudinary uploads if MongoDB save fails
    if (uploadedTracker.length > 0) {
      await deleteManyFromCloudinary(uploadedTracker)
    }
    return res.status(500).json({ message: error.message || 'Failed to create blog' })
  }
}

export const updateBlog = async (req, res) => {
  let newlyUploadedTracker = []
  try {
    const blog = await findBlogByIdOrSendError(req.params.id, res)
    if (!blog) return

    if (!canManageBlog(blog, req.user)) {
      return res.status(403).json({ message: 'Not authorized to update this blog' })
    }

    const { title, category, summary, content, status } = req.body || {}

    if (content !== undefined) {
      const normalizedContent = normalizeContent(content)
      if (normalizedContent.length === 0) {
        return res.status(400).json({ message: 'Content cannot be empty' })
      }
      blog.content = normalizedContent
    }

    const uploaded = await uploadIncomingBlogFiles(req.files)
    newlyUploadedTracker = uploaded.uploadedTracker

    if (title !== undefined) blog.title = String(title).trim()
    if (category !== undefined) blog.category = String(category).trim() || 'Technology'
    if (summary !== undefined) blog.summary = String(summary).trim()
    if (status !== undefined) blog.status = status

    const assetsToDeleteAfterSave = applyBlogMediaUpdates(blog, req.body, uploaded)
    const updatedBlog = await blog.save()

    // Delete replaced/removed previous Cloudinary assets only after DB update succeeds
    if (assetsToDeleteAfterSave.length > 0) {
      await deleteManyFromCloudinary(assetsToDeleteAfterSave)
    }

    await updatedBlog.populate('author', PUBLIC_AUTHOR_FIELDS)

    return res.status(200).json(updatedBlog)
  } catch (error) {
    // Rollback newly uploaded assets if DB save failed
    if (newlyUploadedTracker.length > 0) {
      await deleteManyFromCloudinary(newlyUploadedTracker)
    }
    return res.status(500).json({ message: error.message || 'Failed to update blog' })
  }
}

export const deleteBlog = async (req, res) => {
  try {
    const blog = await findBlogByIdOrSendError(req.params.id, res)
    if (!blog) return

    if (!canManageBlog(blog, req.user)) {
      return res.status(403).json({ message: 'Not authorized to delete this blog' })
    }

    const assetsToDelete = collectBlogAssets(blog)

    await Promise.all([
      blog.deleteOne(),
      Comment.deleteMany({ blog: blog._id }),
      User.updateMany({ savedBlogs: blog._id }, { $pull: { savedBlogs: blog._id } }),
    ])

    const cleanup = await deleteManyFromCloudinary(assetsToDelete)

    return res.status(200).json({
      message: 'Blog deleted successfully',
      id: blog._id,
      cloudinaryCleanup: cleanup,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete blog' })
  }
}
