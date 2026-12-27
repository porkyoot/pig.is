import { CUTE_EMOJI_ASSETS, type CuteEmojiId } from "../../tokens/emojiPack";

type EmojiSize = "sm" | "md";

export function EmojiGlyph({
  emoji,
  size = "sm",
  alt = "",
}: {
  readonly emoji: CuteEmojiId;
  readonly size?: EmojiSize;
  readonly alt?: string;
}) {
  const px = size === "md" ? 20 : 18;
  return (
    <img
      src={CUTE_EMOJI_ASSETS[emoji]}
      alt={alt}
      aria-hidden={alt.length === 0 ? "true" : undefined}
      className={`pig-emoji pig-emoji--${size}`}
      width={px}
      height={px}
      loading="lazy"
      decoding="async"
    />
  );
}
