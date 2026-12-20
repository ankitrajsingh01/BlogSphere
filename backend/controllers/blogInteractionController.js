import Blog from '../models/Blog.js'
import Comment from '../models/Comment.js'
import User from '../models/User.js'
import {
  PUBLIC_AUTHOR_FIELDS,
  findBlogByIdOrSendError,
  isValidObjectId,
} from '../utils/blogHelpers.js'

export const getMyDashboard = async (req, res) => {
  try {
    const userId = req.user.id

    const [myBlogs, likedBlogs, currentUser] = await Promise.all([
      Blog.find({ author: userId })
        .populate('author', PUBLIC_AUTHOR_FIELDS)
        .populate({
          path: 'comments',
          options: { sort: { createdAt: -1 } },
          populate: { path: 'author', select: PUBLIC_AUTHOR_FIELDS },
        })
        .sort({ createdAt: -1 }),
      Blog.find({ likes: userId })
        .populate('author', PUBLIC_AUTHOR_FIELDS)
        .sort({ createdAt: -1 }),
      User.findById(userId).populate({
        path: 'savedBlogs',
        populate: { path: 'author', select: PUBLIC_AUTHOR_FIELDS },
      }),
    ])

    let totalLikes = 0
    let totalComments = 0
    let publishedCount = 0
    let draftCount = 0
    const receivedComments = []

    for (const blog of myBlogs) {
      totalLikes += blog.likes?.length || 0
      totalComments += blog.comments?.length || 0
      if (blog.status === 'published') {
        publishedCount += 1
      } else {
        draftCount += 1
      }

      for (const comment of blog.comments || []) {
        receivedComments.push({
          id: comment._id,
          text: comment.text,
          createdAt: comment.createdAt,
          blogId: blog._id,
          blogTitle: blog.title,
          commenter: comment.author || { name: 'BlogSphere User' },
        })
      }
    }

    receivedComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    return res.status(200).json({
      stats: {
        totalBlogs: myBlogs.length,
        publishedCount,
        draftCount,
        totalLikes,
        totalComments,
      },
      myBlogs,
      likedBlogs,
      receivedComments,
      savedBlogs: currentUser?.savedBlogs || [],
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load dashboard' })
  }
}

export const toggleBlogLike = async (req, res) => {
  try {
    const blog = await findBlogByIdOrSendError(req.params.id, res)
    if (!blog) return

    const userId = req.user.id
    const alreadyLiked = blog.likes.some((id) => id.toString() === userId)

    blog.likes = alreadyLiked
      ? blog.likes.filter((id) => id.toString() !== userId)
      : [...blog.likes, userId]

    await blog.save()

    return res.status(200).json({
      liked: !alreadyLiked,
      likesCount: blog.likes.length,
      likes: blog.likes,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to toggle like' })
  }
}

export const addBlogComment = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid blog ID' })
    }

    const text = String(req.body?.text || '').trim()
    if (!text) {
      return res.status(400).json({ message: 'Comment text is required' })
    }

    const blog = await Blog.findById(req.params.id)
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' })
    }

    const comment = await Comment.create({
      blog: blog._id,
      author: req.user.id,
      text,
    })

    blog.comments.push(comment._id)
    await blog.save()
    await comment.populate('author', PUBLIC_AUTHOR_FIELDS)

    return res.status(201).json({
      comment,
      commentsCount: blog.comments.length,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to add comment' })
  }
}

export const toggleSaveBlog = async (req, res) => {
  try {
    const blog = await findBlogByIdOrSendError(req.params.id, res)
    if (!blog) return

    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const blogIdStr = blog._id.toString()
    const alreadySaved = user.savedBlogs.some((id) => id.toString() === blogIdStr)

    user.savedBlogs = alreadySaved
      ? user.savedBlogs.filter((id) => id.toString() !== blogIdStr)
      : [...user.savedBlogs, blog._id]

    await user.save()

    return res.status(200).json({
      saved: !alreadySaved,
      savedBlogs: user.savedBlogs,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to toggle saved blog' })
  }
}
