/**
 * Avatar placeholder vetorial inspirado diretamente na logo oficial da PetSanny:
 * fundo verde musgo/oliva, coração bicolor (pêssego + creme) e silhueta acolhedora.
 */
export function PetAvatar({
  species = 'Cão',
  theme = 'moss',
  size = 'md',
  avatarUrl = null,
  className = '',
}) {
  const sizeClasses = {
    sm: 'w-9 h-9',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
  }

  const themeBg = {
    moss: 'from-sanny-moss-600 to-sanny-moss-700',
    peach: 'from-sanny-peach-500 to-sanny-peach-600',
    sage: 'from-sanny-moss-500 to-sanny-moss-600',
  }[theme] || 'from-sanny-moss-600 to-sanny-moss-700'

  if (avatarUrl) {
    return (
      <div
        className={`relative shrink-0 rounded-2xl bg-gradient-to-br ${themeBg} p-0.5 shadow-sm overflow-hidden ${sizeClasses[size] || sizeClasses.md} ${className}`}
      >
        <img
          src={avatarUrl}
          alt="Foto do pet"
          className="w-full h-full object-cover rounded-[14px]"
        />
      </div>
    )
  }

  const isCat = species.toLowerCase().includes('gato')

  return (
    <div
      className={`relative shrink-0 rounded-2xl bg-gradient-to-br ${themeBg} p-1.5 shadow-sm flex items-center justify-center overflow-hidden ${sizeClasses[size] || sizeClasses.md} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Metade esquerda do coração em pêssego e direita em creme, como na logo */}
        <path
          d="M32 17.4C29.8 14.2 26.2 12 22 12C15.5 12 10 17.5 10 24.5C10 35.5 21 45.8 28 51"
          fill="none"
          stroke="#F2B885"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M32 17.4C34.2 14.2 37.8 12 42 12C48.5 12 54 17.5 54 24.5C54 35.5 43 45.8 36 51"
          fill="none"
          stroke="#FFF5E6"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {isCat ? (
          /* Silhueta minimalista de gato em creme e detalhes em musgo/pêssego */
          <g>
            <path
              d="M21 52L23.5 31L20 20L27.5 24.5C29 24 30.5 23.8 32 23.8C33.5 23.8 35 24 36.5 24.5L44 20L40.5 31L43 52H21Z"
              fill="#FFF5E6"
            />
            <circle cx="28" cy="32.5" r="1.8" fill="#3D5533" />
            <circle cx="36" cy="32.5" r="1.8" fill="#3D5533" />
            <path d="M30.2 35.8L32 37.5L33.8 35.8H30.2Z" fill="#E3985B" />
          </g>
        ) : (
          /* Silhueta de cão inspirada diretamente no desenho da logo PetSanny */
          <g>
            <path
              d="M20 52L25.5 33C25.5 25.5 30.5 21 37 21C41 21 44.5 23.5 46 27.5H49.5C51.2 27.5 52.5 28.8 52.5 30.5C52.5 33.8 49.5 36.5 45.5 36.5H41.5L43 52H20Z"
              fill="#FFF5E6"
            />
            <path
              d="M28 24.5C23.5 25.5 20.5 30 21.5 35C22.2 38.2 25.5 39.2 28.2 37.8C30.8 36.4 31.2 31.2 29.8 26.5C29.4 25.2 28.7 24.4 28 24.5Z"
              fill="#F2B885"
            />
            <circle cx="40.5" cy="28" r="1.7" fill="#3D5533" />
            <circle cx="51" cy="29.5" r="2" fill="#3D5533" />
          </g>
        )}
      </svg>
    </div>
  )
}
