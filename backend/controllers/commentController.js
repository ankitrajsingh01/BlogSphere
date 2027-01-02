import Blog from '../models/Blog.js'
import Comment from '../models/Comment.js'
import {
  PUBLIC_AUTHOR_FIELDS,
  canManageBlog,
  isValidObjectId,
} from '../utils/blogHelpers.js'

const MAX_COMMENT_LENGTH = 2000

const validateCommentText = (rawText, res) => {
  const text = String(rawText || '').trim()
  if (!text) {
    res.status(400).json({ message: 'Comment text is required' })
    return null
  }
  if (text.length > MAX_COMMENT_LENGTH) {
    res
      .status(400)
      .json({ message: `Comment cannot exceed ${MAX_COMMENT_LENGTH} characters` })
    return null
  }
  return text
}

const findAccessibleBlog = async (blogId, user, res) => {
  if (!isValidObjectId(blogId)) {
    res.status(400).json({ message: 'Invalid blog ID' })
    return null
  }

  const blog = await Blog.findById(blogId).select('status author')
  if (!blog) {
    res.status(404).json({ message: 'Blog not found' })
    return null
  }

  if (blog.status !== 'published' && (!user || !canManageBlog(blog, user))) {
    res.status(404).json({ message: 'Blog not found' })
    return null
  }

  return blog
}

const findOwnedComment = async (blogId, commentId, userId, res) => {
  if (!isValidObjectId(blogId) || !isValidObjectId(commentId)) {
    res.status(400).json({ message: 'Invalid blog or comment ID' })
    return null
  }

  const comment = await Comment.findOne({ _id: commentId, blog: blogId })
  if (!comment) {
    res.status(404).json({ message: 'Comment not found' })
    return null
  }

  if (comment.author.toString() !== userId) {
    res.status(403).json({ message: 'Not authorized to modify this comment' })
    return null
  }

  return comment
}

/**
 * Fetches all comments for a blog and groups flat replies under their parent comment.
 */
export const fetchStructuredComments = async (blogId, sort = 'newest') => {
  const docs = await Comment.find({ blog: blogId })
    .populate('author', PUBLIC_AUTHOR_FIELDS)
    .sort({ createdAt: 1 })
    .lean()

  const parentMap = new Map()
  const replyDocs = []

  for (const doc of docs) {
    const normalized = {
      ...doc,
      likes: Array.isArray(doc.likes) ? doc.likes : [],
      isEdited: Boolean(doc.isEdited),
    }

    if (!doc.parentComment) {
      normalized.replies = []
      parentMap.set(String(doc._id), normalized)
    } else {
      replyDocs.push(normalized)
    }
  }

  for (const reply of replyDocs) {
    const parent = parentMap.get(String(reply.parentComment))
    if (parent) {
      parent.replies.push(reply)
    }
  }

  const comments = Array.from(parentMap.values())
  if (sort === 'top') {
    comments.sort(
      (a, b) =>
        b.likes.length - a.likes.length ||
        b.replies.length - a.replies.length ||
        new Date(b.createdAt) - new Date(a.createdAt)
    )
  } else {
    comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  const totalCount = comments.reduce((sum, item) => sum + 1 + item.replies.length, 0)
  return { comments, totalCount }
}

export const getBlogComments = async (req, res) => {
  try {
    const blog = await findAccessibleBlog(req.params.id, req.user, res)
    if (!blog) return

    const sort = req.query.sort === 'top' ? 'top' : 'newest'
    const { comments, totalCount } = await fetchStructuredComments(blog._id, sort)

    return res.status(200).json({ comments, commentsCount: totalCount })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch comments' })
  }
}

const createCommentEntry = async (req, res, explicitParentId = null) => {
  const blog = await findAccessibleBlog(req.params.id, req.user, res)
  if (!blog) return

  const text = validateCommentText(req.body?.text, res)
  if (!text) return

  const rawParentId = explicitParentId || req.body?.parentCommentId || null
  let resolvedParentId = null
  let resolvedReplyToId = null

  if (rawParentId) {
    if (!isValidObjectId(rawParentId)) {
      return res.status(400).json({ message: 'Invalid parent comment ID' })
    }

    const target = await Comment.findOne({ _id: rawParentId, blog: blog._id }).select(
      'parentComment replyToComment'
    )
    if (!target) {
      return res.status(404).json({ message: 'Parent comment not found' })
    }

    // Keep replies in a single flat parent bucket while capping visual branching at 2 levels
    if (!target.parentComment) {
      resolvedParentId = target._id
    } else {
      resolvedParentId = target.parentComment
      resolvedReplyToId = target.replyToComment || target._id
    }
  }

  const comment = await Comment.create({
    blog: blog._id,
    author: req.user.id,
    parentComment: resolvedParentId,
    replyToComment: resolvedReplyToId,
    text,
  })

  await Blog.findByIdAndUpdate(blog._id, { $addToSet: { comments: comment._id } })
  await comment.populate('author', PUBLIC_AUTHOR_FIELDS)

  const commentObj = comment.toObject()
  if (!resolvedParentId) {
    commentObj.replies = []
  }

  const commentsCount = await Comment.countDocuments({ blog: blog._id })

  return res.status(201).json({
    comment: commentObj,
    commentsCount,
  })
}

export const addBlogComment = async (req, res) => {
  try {
    return await createCommentEntry(req, res, null)
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to add comment' })
  }
}

export const addCommentReply = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.commentId)) {
      return res.status(400).json({ message: 'Invalid comment ID' })
    }
    return await createCommentEntry(req, res, req.params.commentId)
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to post reply' })
  }
}

export const updateComment = async (req, res) => {
  try {
    const comment = await findOwnedComment(
      req.params.id,
      req.params.commentId,
      req.user.id,
      res
    )
    if (!comment) return

    const text = validateCommentText(req.body?.text, res)
    if (!text) return

    if (text !== comment.text) {
      comment.text = text
      comment.isEdited = true
      await comment.save()
    }

    await comment.populate('author', PUBLIC_AUTHOR_FIELDS)

    return res.status(200).json({ comment })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update comment' })
  }
}

export const deleteComment = async (req, res) => {
  try {
    const comment = await findOwnedComment(
      req.params.id,
      req.params.commentId,
      req.user.id,
      res
    )
    if (!comment) return

    let idsToDelete = [comment._id]
    if (!comment.parentComment) {
      const childReplies = await Comment.find({
        blog: req.params.id,
        parentComment: comment._id,
      }).select('_id')
      idsToDelete = [comment._id, ...childReplies.map((r) => r._id)]
    } else if (!comment.replyToComment) {
      const subReplies = await Comment.find({
        blog: req.params.id,
        replyToComment: comment._id,
      }).select('_id')
      idsToDelete = [comment._id, ...subReplies.map((r) => r._id)]
    }

    await Comment.deleteMany({ _id: { $in: idsToDelete } })
    await Blog.findByIdAndUpdate(req.params.id, {
      $pull: { comments: { $in: idsToDelete } },
    })

    const commentsCount = await Comment.countDocuments({ blog: req.params.id })

    return res.status(200).json({
      message: 'Comment deleted successfully',
      deletedIds: idsToDelete.map(String),
      parentCommentId: comment.parentComment ? String(comment.parentComment) : null,
      commentsCount,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete comment' })
  }
}

export const toggleCommentLike = async (req, res) => {
  try {
    const { id: blogId, commentId } = req.params
    if (!isValidObjectId(blogId) || !isValidObjectId(commentId)) {
      return res.status(400).json({ message: 'Invalid blog or comment ID' })
    }

    const comment = await Comment.findOne({ _id: commentId, blog: blogId }).select('likes')
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' })
    }

    const userId = req.user.id
    const alreadyLiked = comment.likes.some((uid) => uid.toString() === userId)

    const updated = await Comment.findByIdAndUpdate(
      comment._id,
      alreadyLiked ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } },
      { new: true }
    ).select('likes')

    return res.status(200).json({
      liked: !alreadyLiked,
      likesCount: updated.likes.length,
      likes: updated.likes,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update comment like' })
  }
}
