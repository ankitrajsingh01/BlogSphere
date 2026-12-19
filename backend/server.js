import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import passport from 'passport'
import connectDB from './config/db.js'
import './config/passport.js'
import authRoutes from './routes/authRoutes.js'
import blogRoutes from './routes/blogRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import cookieParser from 'cookie-parser'

connectDB()

const app = express()
app.use(cookieParser())
app.use(passport.initialize())

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
].filter(Boolean)

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
)
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'BlogSphere API' })
})

app.use('/api/auth', authRoutes)
app.use('/api/blogs', blogRoutes)
app.use('/api/ai', aiRoutes)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
