export const ANCHOR_ICON_SRC = "/favicon-light.png";
export const ANCHOR_ICON_DARK_SRC = "/favicon-dark.png";

export const ANCHOR_WORDMARK_SRC =
  "/assets/aistudio/Gemini_Generated_Image_58178fc48c9b948f_919a1e5d.jpeg";

type IconProps = {
  size?: number;
  className?: string;
  alt?: string;
};

export function BrandLogo({
  size = 36,
  className = "",
  alt = "Anchor icon",
}: IconProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-visible shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={ANCHOR_ICON_SRC}
        alt={alt}
        className="block dark:hidden h-full w-full object-contain select-none pointer-events-none"
      />
      <img
        src={ANCHOR_ICON_DARK_SRC}
        alt={alt}
        className="hidden dark:block h-full w-full object-contain select-none pointer-events-none"
      />
    </span>
  );
}

type WordmarkProps = {
  height?: number;
  className?: string;
  alt?: string;
};

export function BrandWordmark({
  height = 56,
  className = "",
  alt = "Anchor",
}: WordmarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-visible shrink-0 ${className}`}
      style={{ height }}
    >
      <img
        src={ANCHOR_WORDMARK_SRC}
        alt={alt}
        referrerPolicy="no-referrer"
        className="brand-logo-cutout h-full w-auto object-contain scale-[1.35] select-none pointer-events-none"
      />
    </span>
  );
}
