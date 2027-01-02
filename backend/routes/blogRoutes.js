import express from 'express'
import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getBlogById,
  streamBlogAttachment,
  updateBlog,
} from '../controllers/blogController.js'
import {
  getMyDashboard,
  toggleBlogLike,
  toggleSaveBlog,
} from '../controllers/blogInteractionController.js'
import {
  addBlogComment,
  addCommentReply,
  deleteComment,
  getBlogComments,
  toggleCommentLike,
  updateComment,
} from '../controllers/commentController.js'
import protect, { optionalProtect } from '../middleware/authMiddleware.js'
import { uploadBlogFiles } from '../config/multer.js'

const blogRouter = express.Router()

blogRouter.get('/', getAllBlogs)
blogRouter.get('/dashboard/me', protect, getMyDashboard)
blogRouter.get('/:id/attachments/:index', streamBlogAttachment)
blogRouter.get('/:id/comments', optionalProtect, getBlogComments)
blogRouter.get('/:id', optionalProtect, getBlogById)
blogRouter.post('/', protect, uploadBlogFiles, createBlog)
blogRouter.put('/:id', protect, uploadBlogFiles, updateBlog)
blogRouter.patch('/:id', protect, uploadBlogFiles, updateBlog)
blogRouter.delete('/:id', protect, deleteBlog)
blogRouter.post('/:id/like', protect, toggleBlogLike)
blogRouter.post('/:id/comments', protect, addBlogComment)
blogRouter.post('/:id/comments/:commentId/replies', protect, addCommentReply)
blogRouter.put('/:id/comments/:commentId', protect, updateComment)
blogRouter.patch('/:id/comments/:commentId', protect, updateComment)
blogRouter.delete('/:id/comments/:commentId', protect, deleteComment)
blogRouter.post('/:id/comments/:commentId/like', protect, toggleCommentLike)
blogRouter.post('/:id/save', protect, toggleSaveBlog)

export default blogRouter
