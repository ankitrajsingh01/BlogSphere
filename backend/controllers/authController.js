import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000 // 7 days

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: COOKIE_MAX_AGE,
  }
}

const signToken = (user) => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }
  return jwt.sign({ id: user._id, email: user.email, name: user.name }, secret, {
    expiresIn: '7d',
  })
}

const setSessionCookie = (res, user) => {
  const token = signToken(user)
  res.cookie('token', token, getCookieOptions())
  return token
}

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || '',
  hasPassword: Boolean(user.password),
})

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {}

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' })
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' })
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    })

    setSessionCookie(res, user)

    return res.status(201).json({
      message: 'Account created successfully',
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to register user' })
  }
}

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {}

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    if (!user.password) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Please continue with Google.',
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    setSessionCookie(res, user)

    return res.status(200).json({
      message: 'Logged in successfully',
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to login' })
  }
}

export const googleAuthCallback = (req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
  if (!req.user) {
    return res.redirect(`${clientUrl}/login?error=google_auth_failed`)
  }

  setSessionCookie(res, req.user)
  return res.redirect(`${clientUrl}/login?auth=success`)
}

export const googleAuthFailure = (_req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
  return res.redirect(`${clientUrl}/login?error=google_auth_failed`)
}

export const logoutUser = (_req, res) => {
  const { maxAge: _unused, ...clearOptions } = getCookieOptions()
  res.clearCookie('token', clearOptions)
  return res.status(200).json({ message: 'Logged out successfully' })
}

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.status(200).json({
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch user session' })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body || {}

    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ message: 'Name cannot be empty' })
      }
      user.name = String(name).trim()
    }

    if (avatar !== undefined) {
      const cleanedAvatar = String(avatar).trim()
      if (
        cleanedAvatar &&
        !cleanedAvatar.startsWith('http://') &&
        !cleanedAvatar.startsWith('https://') &&
        !cleanedAvatar.startsWith('data:image/')
      ) {
        return res.status(400).json({
          message: 'Profile image must be a valid image upload or http(s) URL',
        })
      }
      user.avatar = cleanedAvatar
    }

    await user.save()

    // Refresh session cookie with updated profile
    setSessionCookie(res, user)

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update profile' })
  }
}

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {}

    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long' })
    }

    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const hadPassword = Boolean(user.password)
    if (hadPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required' })
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password)
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' })
      }
    }

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(newPassword, salt)
    await user.save()

    return res.status(200).json({
      message: hadPassword ? 'Password updated successfully' : 'Password set successfully',
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update password' })
  }
}
