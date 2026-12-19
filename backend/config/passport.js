import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import User from '../models/User.js'

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const googleId = profile.id
        const email = profile.emails?.[0]?.value?.toLowerCase()
        const name = profile.displayName || 'Google User'
        const avatar = profile.photos?.[0]?.value || ''

        if (!email) {
          return done(new Error('Google account did not return an email address'), null)
        }

        let user = await User.findOne({
          $or: [{ googleId }, { email }],
        })

        if (user) {
          let needsSave = false
          if (!user.googleId) {
            user.googleId = googleId
            needsSave = true
          }
          if (!user.avatar && avatar) {
            user.avatar = avatar
            needsSave = true
          }
          if (!user.name && name) {
            user.name = name
            needsSave = true
          }
          if (needsSave) {
            await user.save()
          }
        } else {
          user = await User.create({
            name,
            email,
            googleId,
            avatar,
          })
        }

        return done(null, user)
      } catch (error) {
        return done(error, null)
      }
    }
  )
)

export default passport
