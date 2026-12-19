import express from 'express'
import passport from 'passport'
import {
  changePassword,
  getCurrentUser,
  googleAuthCallback,
  googleAuthFailure,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
} from '../controllers/authController.js'
import protect from '../middleware/authMiddleware.js'

const authRouter = express.Router()

authRouter.post('/signup', registerUser)
authRouter.post('/login', loginUser)
authRouter.post('/logout', logoutUser)
authRouter.get('/me', protect, getCurrentUser)
authRouter.put('/profile', protect, updateProfile)
authRouter.put('/password', protect, changePassword)

authRouter.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account',
    session: false,
  })
)

authRouter.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/api/auth/google/failure',
  }),
  googleAuthCallback
)

authRouter.get('/google/failure', googleAuthFailure)

export default authRouter
