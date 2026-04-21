export default function Avatar({ name = '', src, size = 'md', className = '' }) {
  const sizes = { xs: 'w-6 h-6 text-[10px]', sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' };

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  // Generate a consistent color from name
  const colors = [
    'from-violet-600 to-purple-700',
    'from-blue-600 to-cyan-600',
    'from-emerald-600 to-teal-600',
    'from-orange-500 to-amber-600',
    'from-pink-600 to-rose-600',
    'from-indigo-600 to-blue-700',
  ];
  const colorIndex = name.charCodeAt(0) % colors.length;
  const gradient = colors[colorIndex];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 bg-gradient-to-br ${gradient} ${className}`}
    >
      {initials || '?'}
    </div>
  );
}
