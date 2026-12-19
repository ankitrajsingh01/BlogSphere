import jwt from 'jsonwebtoken'

const protect = (req, res, next) => {
  const cookieToken = req.cookies?.token
  const authHeader = req.headers.authorization
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

  const token = cookieToken || bearerToken
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, session missing' })
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    return res.status(500).json({ message: 'Server JWT configuration missing' })
  }

  try {
    const decoded = jwt.verify(token, secret)
    req.user = decoded
    next()
  } catch {
    return res.status(401).json({ message: 'Not authorized, invalid session' })
  }
}

export default protect
