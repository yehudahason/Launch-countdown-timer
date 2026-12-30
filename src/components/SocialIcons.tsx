const platforms = ["Facebook", "Instagram", "Pinterest"] as const;

export default function SocialIcons() {
  return (
    <ul aria-label="Social platforms" className="z-15 flex gap-5">
      {platforms.map((platform) => (
        <li key={platform}>
          <img
            className="social-icon"
            src={`${import.meta.env.BASE_URL}icons/icon-${platform.toLowerCase()}.svg`}
            alt={platform}
          />
        </li>
      ))}
    </ul>
  );
}
