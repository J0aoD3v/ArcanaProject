export default function ProfileAvatar({ className, imageUrl }) {
  return (
    <span className={className} aria-hidden="true">
      {imageUrl ? (
        <img className="profile-avatar-image" src={imageUrl} alt="" />
      ) : (
        <svg
          className="profile-avatar-icon"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="8" r="4" fill="currentColor" />
          <path
            d="M4.5 20c.5-4 3.2-6 7.5-6s7 2 7.5 6"
            fill="currentColor"
          />
        </svg>
      )}
    </span>
  )
}
