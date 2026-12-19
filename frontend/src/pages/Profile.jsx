import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import Navbar from '../components/Navbar'
import { getUserAvatarColor } from '../utils/avatarColor'
import Loader from '../components/loader'
import {
  changeUserPassword,
  fetchCurrentUser,
  getStoredUser,
  saveAuthSession,
  updateUserProfile,
} from '../utils/api'

const compressImageFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxSide = 320
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const width = Math.round(img.width * scale)
        const height = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.onerror = () => reject(new Error('Could not read selected image file.'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('Failed to load selected image file.'))
    reader.readAsDataURL(file)
  })

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  disabled,
  autoComplete,
}) => {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className="w-full pl-4 pr-11 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
        >
          {visible ? (
            <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 3l18 18" strokeLinecap="round" />
              <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" strokeLinecap="round" />
              <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c5 0 9 4 10 7-.4 1.3-1.2 2.6-2.3 3.7M6.6 6.6C4.4 8 2.9 10 2 12c1 3 5 7 10 7 1.6 0 3.1-.4 4.4-1.1" strokeLinecap="round" />
            </svg>
          ) : (
            <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

const Profile = () => {
  const [user, setUser] = useState(() => getStoredUser())
  const [loading, setLoading] = useState(() => !getStoredUser())
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null)
  const fileInputRef = useRef(null)

  // Edit Profile (Name + Avatar) state
  const [nameInput, setNameInput] = useState(() => getStoredUser()?.name || '')
  const [avatarInput, setAvatarInput] = useState(() => getStoredUser()?.avatar || '')
  const [savingProfile, setSavingProfile] = useState(false)

  // Change / Set Password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    let active = true
    fetchCurrentUser()
      .then((data) => {
        if (active && data?.user) {
          saveAuthSession(data)
          setUser(data.user)
          setNameInput(data.user.name || '')
          setAvatarInput(data.user.avatar || '')
          setFailedAvatarUrl(null)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const previewAvatar = avatarInput.trim()
  const avatarFailed = Boolean(previewAvatar) && failedAvatarUrl === previewAvatar

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WebP).')
      return
    }

    try {
      const dataUrl = await compressImageFile(file)
      setAvatarInput(dataUrl)
      setFailedAvatarUrl(null)
    } catch (err) {
      toast.error(err.message || 'Failed to process image.')
    } finally {
      e.target.value = ''
    }
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    if (!nameInput.trim()) {
      toast.error('Name is required.')
      return
    }

    try {
      setSavingProfile(true)
      const data = await updateUserProfile({
        name: nameInput.trim(),
        avatar: avatarInput.trim(),
      })
      if (data?.user) {
        saveAuthSession(data)
        setUser(data.user)
        setNameInput(data.user.name)
        setAvatarInput(data.user.avatar || '')
        setFailedAvatarUrl(null)
      }
      toast.success(data?.message || 'Profile updated successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    const requiresCurrent = user?.hasPassword !== false

    if (requiresCurrent && !currentPassword) {
      toast.error('Current password is required.')
      return
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match.')
      return
    }

    try {
      setSavingPassword(true)
      const data = await changeUserPassword({
        currentPassword: requiresCurrent ? currentPassword : '',
        newPassword,
      })
      if (data?.user) {
        saveAuthSession(data)
        setUser(data.user)
      }
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success(data?.message || 'Password updated successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to update password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F2FF] via-white to-[#F7F6FF] text-slate-900">
      <Navbar />

      {loading ? (
        <Loader fullScreen text="Loading profile..." />
      ) : !user ? (
        <main className="max-w-xl mx-auto px-5 sm:px-8 py-20 text-center animate-fade-up">
          <h1 className="text-3xl font-extrabold text-slate-900">Sign in to view your profile</h1>
          <p className="mt-2.5 text-slate-600">
            Please login to manage your profile and publish blogs on BlogSphere.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-md shadow-indigo-500/25"
          >
            Go to Login
          </Link>
        </main>
      ) : (
        <main className="max-w-4xl mx-auto px-5 sm:px-8 py-10 space-y-6 animate-fade-up">
          {/* Hidden File Input for Avatar Upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Top Profile Summary Card */}
          <section className="bg-white rounded-3xl border border-indigo-100 shadow-xl shadow-indigo-500/8 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5 min-w-0">
              <div className="relative shrink-0">
                {previewAvatar && !avatarFailed ? (
                  <img
                    src={previewAvatar}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedAvatarUrl(previewAvatar)}
                    className="w-20 h-20 rounded-full object-cover ring-4 ring-indigo-100"
                  />
                ) : (
                  <div
                    className={`w-20 h-20 rounded-full ${getUserAvatarColor(user)} text-white text-2xl font-bold flex items-center justify-center uppercase ring-4 ring-indigo-100`}
                  >
                    {(nameInput || user.name)?.charAt(0) || 'U'}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Change profile photo"
                  aria-label="Change profile photo"
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#5B3DF5] hover:bg-[#4338CA] text-white shadow-md ring-2 ring-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
                    />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </button>
              </div>

              <div className="min-w-0">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#5B3DF5] border border-indigo-100">
                  BlogSphere Member
                </span>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 truncate">
                  {user.name}
                </h1>
                <p className="text-sm text-slate-500 truncate">{user.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/add-blog"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] to-[#4F46E5] rounded-full shadow-md shadow-indigo-500/25 hover:-translate-y-0.5 transition-all"
              >
                + Add Blog
              </Link>
              <Link
                to="/explore"
                className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-indigo-200 rounded-full hover:border-[#5B3DF5] hover:text-[#5B3DF5] transition-all"
              >
                Explore Blogs
              </Link>
            </div>
          </section>

          {/* Edit Profile & Change Password Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Edit Profile Form */}
            <section className="bg-white rounded-3xl border border-indigo-100 shadow-lg shadow-indigo-500/6 p-6 sm:p-7">
              <h2 className="text-lg font-bold text-slate-900">Edit Profile</h2>
              <p className="mt-1 text-xs text-slate-500">
                Update your display name and profile photo shown across BlogSphere.
              </p>

              <form onSubmit={handleProfileSave} className="mt-5 space-y-4" noValidate>

                {/* Profile Photo Controls */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Profile Photo
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={savingProfile}
                      className="px-4 py-2 text-xs font-semibold text-[#5B3DF5] bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100/70 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      Upload Photo
                    </button>
                    {avatarInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarInput('')
                          setFailedAvatarUrl(null)
                        }}
                        disabled={savingProfile}
                        className="px-3.5 py-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100/70 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <input
                    id="profile-avatar-url"
                    type="text"
                    value={avatarInput.startsWith('data:image/') ? '' : avatarInput}
                    onChange={(e) => {
                      setAvatarInput(e.target.value)
                      setFailedAvatarUrl(null)
                    }}
                    disabled={savingProfile}
                    placeholder={
                      avatarInput.startsWith('data:image/')
                        ? 'Custom photo selected (click Save Changes)'
                        : 'Or paste an image URL (https://...)'
                    }
                    className="mt-2.5 w-full px-4 py-2.5 text-xs bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all disabled:opacity-60"
                  />
                </div>

                <div>
                  <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    disabled={savingProfile}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 transition-all disabled:opacity-60"
                  />
                </div>

                <div>
                  <label htmlFor="profile-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    value={user.email || ''}
                    disabled
                    className="w-full px-4 py-3 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] via-[#5338F0] to-[#4F46E5] rounded-xl shadow-md shadow-indigo-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-65"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </section>

            {/* Change / Set Password Form */}
            <section className="bg-white rounded-3xl border border-indigo-100 shadow-lg shadow-indigo-500/6 p-6 sm:p-7">
              <h2 className="text-lg font-bold text-slate-900">
                {user.hasPassword === false ? 'Set Password' : 'Change Password'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {user.hasPassword === false
                  ? 'Add a password so you can also sign in with email & password.'
                  : 'Keep your account secure with a strong password.'}
              </p>

              <form onSubmit={handlePasswordSave} className="mt-5 space-y-4" noValidate>

                {user.hasPassword !== false && (
                  <PasswordInput
                    id="current-password"
                    label="Current Password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    disabled={savingPassword}
                    autoComplete="current-password"
                  />
                )}

                <PasswordInput
                  id="new-password"
                  label="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  disabled={savingPassword}
                  autoComplete="new-password"
                />

                <PasswordInput
                  id="confirm-password"
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  disabled={savingPassword}
                  autoComplete="new-password"
                />

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] via-[#5338F0] to-[#4F46E5] rounded-xl shadow-md shadow-indigo-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-65"
                >
                  {savingPassword
                    ? 'Updating...'
                    : user.hasPassword === false
                    ? 'Set Password'
                    : 'Update Password'}
                </button>
              </form>
            </section>
          </div>
        </main>
      )}
    </div>
  )
}

export default Profile
