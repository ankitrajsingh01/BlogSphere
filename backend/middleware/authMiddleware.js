import jwt from 'jsonwebtoken'

const extractToken = (req) => {
  const cookieToken = req.cookies?.token
  const authHeader = req.headers.authorization
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

  return cookieToken || bearerToken
}

const protect = (req, res, next) => {
  const token = extractToken(req)
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, session missing' })
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    return res.status(500).json({ message: 'Server JWT configuration missing' })
  }

  try {
    req.user = jwt.verify(token, secret)
    next()
  } catch {
    return res.status(401).json({ message: 'Not authorized, invalid session' })
  }
}

export const optionalProtect = (req, _res, next) => {
  const token = extractToken(req)
  const secret = process.env.JWT_SECRET
  if (token && secret) {
    try {
      req.user = jwt.verify(token, secret)
    } catch {
      req.user = undefined
    }
  }
  next()
}

export default protect
