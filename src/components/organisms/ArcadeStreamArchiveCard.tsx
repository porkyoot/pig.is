import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingArchiveItem } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const headerStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "1",
});
const titleGroupStyle = css({ display: "inline-flex", alignItems: "center", gap: "2", minWidth: "0" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "Arcade & Streams", en: "Arcade & Stream Archive" },
  subtitle: { fr: "Jeux en live & soirées multi", en: "Streamed & multiplayer nights" },
  listAria: { fr: "Jeux pratiqués en stream et soirées multi", en: "Streamed and multiplayer games" },
} as const satisfies Record<string, LocalizedString>;

function renderArchiveTile(game: GamingArchiveItem, locale: Locale) {
  return (
    <li key={game.id} className="pig-gaming-tile">
      <div className={headerStyle}>
        <span className={titleGroupStyle}>
          <Icon name={game.iconName} size="sm" filled />
          <strong className={typography({ role: "title" })}>{game.name}</strong>
        </span>
        <Badge label={game.platform} tone={game.tone} variant="glass" />
      </div>
      <p className={typography({ role: "label" })}>{t(game.genre, locale)}</p>
      <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(game.vibe, locale)}</p>
    </li>
  );
}

export function ArcadeStreamArchiveCard({
  games,
  initialLocale = "fr",
}: {
  readonly games: readonly GamingArchiveItem[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="videogame_asset"
      tone="tertiary"
    >
      <ul className="pig-gaming-archiveGrid" aria-label={t(COPY.listAria, locale)}>
        {games.map((game) => renderArchiveTile(game, locale))}
      </ul>
    </WindowCard>
  );
}
