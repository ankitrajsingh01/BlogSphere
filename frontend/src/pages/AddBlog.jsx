import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import Navbar from '../components/Navbar'
import BackButton from '../components/BackButton'
import CustomSelect from '../components/CustomSelect'
import Loader from '../components/loader'
import RichTextEditor from '../components/RichTextEditor'
import { BLOG_CATEGORIES } from '../assets/assets'
import { createBlogPost, fetchBlogById, fetchBlogs, generateBlogWithAI, getStoredUser, updateBlogPost } from '../utils/api'

const WRITABLE_CATEGORIES = BLOG_CATEGORIES.filter((cat) => cat !== 'All')
const STATUS_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
]

const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const AddBlog = () => {
  const { id } = useParams()
  const isEditMode = Boolean(id)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Technology')
  const [categoryOptions, setCategoryOptions] = useState(WRITABLE_CATEGORIES)
  const [summary, setSummary] = useState('')
  const [content, setContent] = useState('')
  const [status, setStatus] = useState('published')

  // New file selections
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [galleryFiles, setGalleryFiles] = useState([]) // [{ file, preview }]
  const [pdfFiles, setPdfFiles] = useState([])

  // Existing Cloudinary assets (when editing)
  const [existingCoverUrl, setExistingCoverUrl] = useState('')
  const [removeCover, setRemoveCover] = useState(false)
  const [existingImages, setExistingImages] = useState([])
  const [removedImageIds, setRemovedImageIds] = useState([])
  const [existingAttachments, setExistingAttachments] = useState([])
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState([])

  const [isLoadingInitial, setIsLoadingInitial] = useState(isEditMode)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGeneratingAI, setIsGeneratingAI] = useState(false)

  const coverInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const pdfInputRef = useRef(null)
  const navigate = useNavigate()
  const currentUser = getStoredUser()

  useEffect(() => {
    if (!currentUser) {
      toast.info('Please login first to write or edit a blog.', {
        toastId: 'auth-required-write',
      })
      navigate('/login', { replace: true })
    }
  }, [currentUser, navigate])

  const hasUser = Boolean(currentUser)

  useEffect(() => {
    if (!hasUser) return
    let active = true
    fetchBlogs({ status: 'published' })
      .then((apiBlogs) => {
        if (!active || !Array.isArray(apiBlogs)) return
        const seen = new Set(WRITABLE_CATEGORIES.map((c) => c.toLowerCase()))
        const merged = [...WRITABLE_CATEGORIES]
        apiBlogs.forEach((b) => {
          const cat = String(b?.category || '').trim()
          if (cat && !seen.has(cat.toLowerCase())) {
            seen.add(cat.toLowerCase())
            merged.push(cat)
          }
        })
        setCategoryOptions(merged)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [hasUser])

  useEffect(() => {
    if (!isEditMode || !currentUser) return
    let active = true
    fetchBlogById(id)
      .then((blog) => {
        if (!active || !blog) return
        setTitle(blog.title || '')
        const loadedCat = blog.category || 'Technology'
        setCategory(loadedCat)
        setCategoryOptions((prev) =>
          prev.some((c) => c.toLowerCase() === loadedCat.toLowerCase())
            ? prev
            : [...prev, loadedCat]
        )
        setSummary(blog.summary || '')
        const loadedContent = Array.isArray(blog.content)
          ? blog.content
              .map((item) => (/<[a-z][\s\S]*>/i.test(item) ? item : `<p>${item}</p>`))
              .join('')
          : blog.content || ''
        setContent(loadedContent)
        setStatus(blog.status || 'published')
        setExistingCoverUrl(blog.image || '')
        setExistingImages(blog.images || [])
        setExistingAttachments(blog.attachments || [])
      })
      .catch((err) => {
        if (active) toast.error(err.message || 'Failed to load blog for editing.')
      })
      .finally(() => {
        if (active) setIsLoadingInitial(false)
      })
    if (!currentUser) {
    return null
  }

  return () => {
      active = false
    }
  }, [id, isEditMode])

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    if (!currentUser) {
    return null
  }

  return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview)
    }
  }, [coverPreview])

  useEffect(() => {
    if (!currentUser) {
    return null
  }

  return () => {
      galleryFiles.forEach((item) => URL.revokeObjectURL(item.preview))
    }
  }, [galleryFiles])

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
    setRemoveCover(false)
    e.target.value = ''
  }

  const handleRemoveSelectedCover = () => {
    if (coverPreview) URL.revokeObjectURL(coverPreview)
    setCoverFile(null)
    setCoverPreview('')
  }

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    const nextItems = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))
    setGalleryFiles((prev) => [...prev, ...nextItems].slice(0, 5))
    e.target.value = ''
  }

  const handleRemoveGalleryFile = (indexToRemove) => {
    setGalleryFiles((prev) => {
      const target = prev[indexToRemove]
      if (target) URL.revokeObjectURL(target.preview)
      return prev.filter((_, idx) => idx !== indexToRemove)
    })
  }

  const handlePdfChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setPdfFiles((prev) => [...prev, ...files].slice(0, 5))
    e.target.value = ''
  }

  const handleRemovePdf = (indexToRemove) => {
    setPdfFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove))
  }

  const handleGenerateWithAI = async () => {
    if (!title.trim()) {
      toast.error('Blog title is required to generate content with AI.')
      return
    }
    try {
      setIsGeneratingAI(true)
      const res = await generateBlogWithAI({ topic: title.trim(), category })
      if (res?.content) {
        setContent(res.content)
      }
    } catch (err) {
      toast.error(
        err.status === 401
          ? 'Please login first to use Generate with AI.'
          : err.message || 'Failed to generate content with AI.'
      )
    } finally {
      setIsGeneratingAI(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const plainContent = content.replace(/<[^>]*>/g, '').trim()
    if (!title.trim()) {
      toast.error('Blog title is required.')
      return
    }
    if (!summary.trim()) {
      toast.error('Short summary is required.')
      return
    }
    if (!plainContent) {
      toast.error('Blog content is required.')
      return
    }

    try {
      setIsSubmitting(true)

      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('category', category)
      formData.append('summary', summary.trim())
      formData.append('status', status)
      formData.append('content', JSON.stringify([content]))

      if (coverFile) {
        formData.append('coverImage', coverFile)
      }
      galleryFiles.forEach(({ file }) => {
        formData.append('images', file)
      })
      pdfFiles.forEach((file) => {
        formData.append('attachments', file)
      })

      if (isEditMode) {
        if (removeCover && !coverFile) {
          formData.append('removeCoverImage', 'true')
        }
        if (removedImageIds.length > 0) {
          formData.append('removeImagePublicIds', JSON.stringify(removedImageIds))
        }
        if (removedAttachmentIds.length > 0) {
          formData.append(
            'removeAttachmentPublicIds',
            JSON.stringify(removedAttachmentIds)
          )
        }
      }

      const savedBlog = isEditMode
        ? await updateBlogPost(id, formData)
        : await createBlogPost(formData)

      toast.success(
        isEditMode
          ? 'Blog updated successfully! Redirecting...'
          : 'Blog published successfully! Redirecting...'
      )
      const targetRoute = savedBlog?._id ? `/blog/${savedBlog._id}` : '/explore'
      setTimeout(() => navigate(targetRoute), 1000)
    } catch (err) {
      if (err.status === 401) {
        toast.error('Please login first to publish or edit a blog.')
      } else {
        toast.error(err.message || 'Failed to save blog. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const visibleExistingImages = existingImages.filter(
    (img) => !removedImageIds.includes(img.publicId)
  )
  const visibleExistingAttachments = existingAttachments.filter(
    (att) => !removedAttachmentIds.includes(att.publicId)
  )

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F4F2FF] via-white to-[#F7F6FF] text-slate-900">
      <Navbar />

      {isLoadingInitial ? (
        <Loader fullScreen text="Loading blog editor..." />
      ) : (
        <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 animate-fade-up">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-dashboard text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
                {isEditMode ? 'Edit Blog' : 'Add New Blog'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isEditMode
                  ? 'Update your article, cover photo, images, or PDF attachments.'
                  : 'Share your story, upload images, and attach PDF resources with the BlogSphere community.'}
              </p>
            </div>
            <BackButton to="/" label="Back to Home" />
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-indigo-100 shadow-xl shadow-indigo-500/8 p-6 sm:p-8 space-y-5"
            noValidate
          >

            <div>
              <label htmlFor="blog-title" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Blog Title
              </label>
              <input
                id="blog-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isSubmitting}
                placeholder="e.g., Building Scalable APIs with Node.js"
                className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 disabled:opacity-60"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="blog-category" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Category
                </label>
                <CustomSelect
                  id="blog-category"
                  value={category}
                  onChange={(nextCat) => {
                    setCategory(nextCat)
                    setCategoryOptions((prev) =>
                      prev.some((c) => c.toLowerCase() === nextCat.toLowerCase())
                        ? prev
                        : [...prev, nextCat]
                    )
                  }}
                  options={categoryOptions}
                  disabled={isSubmitting}
                  allowCustom
                  customPlaceholder="Search or type custom category..."
                />
              </div>

              <div>
                <label htmlFor="blog-status" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Status
                </label>
                <CustomSelect
                  id="blog-status"
                  value={status}
                  onChange={setStatus}
                  options={STATUS_OPTIONS}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Cover Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Cover Image (Max 5MB — JPG, PNG, WEBP, GIF)
              </label>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleCoverChange}
                className="hidden"
              />

              {coverPreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-indigo-200 bg-slate-50">
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-full h-52 object-cover"
                  />
                  <div className="p-3 bg-white/95 border-t border-indigo-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {coverFile?.name} ({formatBytes(coverFile?.size)})
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveSelectedCover}
                      disabled={isSubmitting}
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : isEditMode && existingCoverUrl && !removeCover ? (
                <div className="relative rounded-2xl overflow-hidden border border-indigo-200 bg-slate-50">
                  <img
                    src={existingCoverUrl}
                    alt="Current cover"
                    className="w-full h-52 object-cover"
                  />
                  <div className="p-3 bg-white/95 border-t border-indigo-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-600">
                      Current cover image
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        disabled={isSubmitting}
                        className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoveCover(true)}
                        disabled={isSubmitting}
                        className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-indigo-200 bg-[#F9F8FF] hover:border-[#5B3DF5] hover:bg-[#F4F2FF] text-center transition-colors cursor-pointer disabled:opacity-60"
                >
                  <p className="text-sm font-semibold text-[#5B3DF5]">
                    + Upload Cover Image
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Click to select a cover image from your device
                  </p>
                </button>
              )}
            </div>

            {/* Multiple Additional Images Upload */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Additional Images (Optional, up to 5)
                </label>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
                >
                  + Add Images
                </button>
              </div>
              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleGalleryChange}
                className="hidden"
              />

              {(visibleExistingImages.length > 0 || galleryFiles.length > 0) && (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {visibleExistingImages.map((img) => (
                    <div
                      key={img.publicId}
                      className="rounded-xl overflow-hidden border border-indigo-100 bg-slate-50"
                    >
                      <img
                        src={img.url}
                        alt={img.originalName || 'Blog image'}
                        className="w-full h-24 object-cover"
                      />
                      <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 bg-white">
                        <span className="text-[11px] text-slate-600 truncate">
                          {img.originalName || 'Saved image'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRemovedImageIds((prev) => [...prev, img.publicId])
                          }
                          disabled={isSubmitting}
                          className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  {galleryFiles.map((item, idx) => (
                    <div
                      key={`${item.file.name}-${idx}`}
                      className="rounded-xl overflow-hidden border border-indigo-200 bg-slate-50"
                    >
                      <img
                        src={item.preview}
                        alt={item.file.name}
                        className="w-full h-24 object-cover"
                      />
                      <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 bg-white">
                        <span className="text-[11px] text-slate-600 truncate">
                          {item.file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryFile(idx)}
                          disabled={isSubmitting}
                          className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PDF Attachments Upload */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  PDF Attachments (Optional, Max 10MB each)
                </label>
                <button
                  type="button"
                  onClick={() => pdfInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
                >
                  + Attach PDF
                </button>
              </div>
              <input
                ref={pdfInputRef}
                type="file"
                multiple
                accept="application/pdf,.pdf"
                onChange={handlePdfChange}
                className="hidden"
              />

              {(visibleExistingAttachments.length > 0 || pdfFiles.length > 0) && (
                <ul className="mt-2 space-y-2">
                  {visibleExistingAttachments.map((att) => (
                    <li
                      key={att.publicId}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-indigo-100 text-xs"
                    >
                      <span className="font-medium text-slate-700 truncate">
                        PDF: {att.originalName} ({formatBytes(att.size)})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRemovedAttachmentIds((prev) => [...prev, att.publicId])
                        }
                        disabled={isSubmitting}
                        className="font-semibold text-rose-600 hover:underline cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </li>
                  ))}

                  {pdfFiles.map((file, idx) => (
                    <li
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F8F7FF] border border-indigo-200 text-xs"
                    >
                      <span className="font-medium text-slate-700 truncate">
                        PDF: {file.name} ({formatBytes(file.size)})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePdf(idx)}
                        disabled={isSubmitting}
                        className="font-semibold text-rose-600 hover:underline cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <label htmlFor="blog-summary" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Short Summary
              </label>
              <input
                id="blog-summary"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                disabled={isSubmitting}
                placeholder="A brief 1-2 line overview of your blog"
                className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#5B3DF5] focus:ring-2 focus:ring-[#5B3DF5]/15 disabled:opacity-60"
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-1.5">
                Content
              </span>
              <RichTextEditor
                value={content}
                onChange={setContent}
                disabled={isSubmitting || isGeneratingAI}
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  Write your topic in Blog Title above to draft content with AI.
                </span>
                <button
                  type="button"
                  onClick={handleGenerateWithAI}
                  disabled={isSubmitting || isGeneratingAI}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#5B3DF5] bg-indigo-50 border border-indigo-200 rounded-full hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isGeneratingAI ? (
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-indigo-300 border-t-[#5B3DF5] animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
                    </svg>
                  )}
                  <span>{isGeneratingAI ? 'Generating...' : 'Generate with AI'}</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Link
                to={isEditMode ? `/blog/${id}` : '/'}
                className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-7 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#5B3DF5] via-[#5338F0] to-[#4F46E5] rounded-full shadow-md shadow-indigo-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-65"
              >
                {isSubmitting && (
                  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                )}
                <span>
                  {isSubmitting
                    ? isEditMode
                      ? 'Updating...'
                      : 'Uploading & Publishing...'
                    : isEditMode
                    ? 'Save Changes'
                    : 'Publish Blog'}
                </span>
              </button>
            </div>
          </form>
        </main>
      )}
    </div>
  )
}

export default AddBlog
