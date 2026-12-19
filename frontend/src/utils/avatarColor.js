const AVATAR_COLOR_CLASSES = [
  'bg-gradient-to-br from-rose-500 to-pink-600',
  'bg-gradient-to-br from-emerald-500 to-teal-600',
  'bg-gradient-to-br from-amber-500 to-orange-600',
  'bg-gradient-to-br from-sky-500 to-blue-600',
  'bg-gradient-to-br from-fuchsia-500 to-purple-600',
  'bg-gradient-to-br from-teal-500 to-cyan-600',
  'bg-gradient-to-br from-orange-500 to-red-600',
  'bg-gradient-to-br from-violet-500 to-indigo-600',
  'bg-gradient-to-br from-pink-500 to-rose-600',
  'bg-gradient-to-br from-lime-600 to-emerald-600',
]

/**
 * Returns a consistent, distinct Tailwind gradient background class per user identity.
 */
export const getUserAvatarColor = (userOrSeed) => {
  const seed =
    typeof userOrSeed === 'object' && userOrSeed !== null
      ? userOrSeed.id || userOrSeed._id || userOrSeed.email || userOrSeed.name || ''
      : String(userOrSeed || '')

  if (!seed) return AVATAR_COLOR_CLASSES[0]

  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }

  return AVATAR_COLOR_CLASSES[hash % AVATAR_COLOR_CLASSES.length]
}
