import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GithubActivitySummary } from "../../domain/githubActivity";
import type { TechEnrichedProject } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { resolveLanguageIconId } from "../../tokens/languageIcons";
import { ActionPill } from "../atoms/ActionPill";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3", flex: "1" });
const topRowStyle = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "2" });
const metaRowStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  color: "onSurfaceVariant",
});
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const GITHUB_PROFILE_URL = "https://github.com/porkyoot";

const COPY = {
  title: { fr: "github_activity.md", en: "github_activity.md" },
  subtitle: {
    fr: "Graphe d'activité & derniers projets (@porkyoot)",
    en: "Activity graph & latest projects (@porkyoot)",
  },
  ctaLabel: { fr: "Explorer @porkyoot sur GitHub", en: "Explore @porkyoot on GitHub" },
  openRepoPrefix: { fr: "Ouvrir le dépôt GitHub", en: "Open GitHub repository" },
  githubBadge: { fr: "GitHub", en: "GitHub" },
  githubTooltip: { fr: "Ouvrir le profil GitHub @porkyoot", en: "Open @porkyoot GitHub profile" },
  updatedPrefix: { fr: "Màj", en: "Updated" },
  contribSuffix: { fr: "contributions sur l'année", en: "contributions in the last year" },
  graphAria: { fr: "Graphe de contributions GitHub de @porkyoot", en: "@porkyoot GitHub contribution graph" },
  latestHeading: { fr: "Derniers projets", en: "Latest Projects" },
} as const satisfies Record<string, LocalizedString>;

function RepoLanguageList({
  repoId,
  languages,
}: {
  readonly repoId: string;
  readonly languages: readonly string[];
}) {
  return (
    <div className="pig-tech-chipRow">
      {languages.map((lang) => {
        const iconId = resolveLanguageIconId(lang);
        return (
          <span
            key={`${repoId}-${lang}`}
            className="pig-lang-badge"
            {...(iconId !== undefined ? { "data-lang": iconId } : {})}
          >
            {iconId !== undefined ? (
              <span className="pig-lang-badge__icon" data-lang={iconId} aria-hidden="true" />
            ) : (
              <Icon name="code" size="xs" />
            )}
            <span>{lang}</span>
          </span>
        );
      })}
    </div>
  );
}

function RepoMetaStats({
  stars,
  updatedAt,
  prefix,
}: {
  readonly stars: number;
  readonly updatedAt: string;
  readonly prefix: string;
}) {
  return (
    <span className={`${typography({ role: "mono" })} ${metaRowStyle}`}>
      <Icon name="star" size="xs" filled />
      <span>{`${String(stars)} · ${prefix} ${updatedAt}`}</span>
    </span>
  );
}

function ContributionHeatmap({
  activity,
  locale,
}: {
  readonly activity: GithubActivitySummary;
  readonly locale: Locale;
}) {
  return (
    <section className="pig-gh-graphBox" aria-label={t(COPY.graphAria, locale)}>
      <div className={topRowStyle}>
        <span className={`${typography({ role: "mono" })} ${mutedStyle}`}>
          {`${String(activity.totalContributions)} ${t(COPY.contribSuffix, locale)}`}
        </span>
        <strong className={typography({ role: "label" })}>{`@${activity.username}`}</strong>
      </div>
      <div className="pig-gh-grid" role="img" aria-label={t(COPY.graphAria, locale)}>
        {activity.days.map((day) => (
          <span
            key={day.date}
            className="pig-gh-cell"
            data-level={String(day.level)}
            title={`${day.date} · level ${String(day.level)}`}
          />
        ))}
      </div>
    </section>
  );
}

function RepoRow({ repo, locale }: { readonly repo: TechEnrichedProject; readonly locale: Locale }) {
  const openLabel = `${t(COPY.openRepoPrefix, locale)} ${repo.repoName}`;
  return (
    <li className="pig-tech-repoCard">
      {repo.featuredImageUrl !== undefined && (
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="pig-tech-repoMedia">
          <img src={repo.featuredImageUrl} alt={repo.repoName} className="pig-tech-repoImg" loading="lazy" />
        </a>
      )}
      <header className={topRowStyle}>
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="pig-tech-repoLink">
          <strong className={typography({ role: "title" })}>{repo.repoName}</strong>
        </a>
        <RepoMetaStats stars={repo.stars} updatedAt={repo.updatedAt} prefix={t(COPY.updatedPrefix, locale)} />
      </header>
      <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(repo.summary, locale)}</p>
      <div className="pig-tech-repoFooter">
        <RepoLanguageList repoId={repo.id} languages={repo.languages} />
        <IconButton
          actionKind="open"
          ariaLabel={openLabel}
          tooltip={openLabel}
          tooltipAlign="end"
          href={repo.url}
          target="_blank"
        />
      </div>
    </li>
  );
}

function renderProfileFooter(profileCta: string) {
  return (
    <div className="pig-card-footer-actions">
      <IconButton
        actionKind="open"
        ariaLabel={profileCta}
        tooltip={profileCta}
        tooltipAlign="end"
        href={GITHUB_PROFILE_URL}
        target="_blank"
      />
    </div>
  );
}

export function GithubCodeCard({
  projects,
  activity,
  initialLocale = "fr",
}: {
  readonly projects: readonly TechEnrichedProject[];
  readonly activity?: GithubActivitySummary;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="code"
      tone="secondary"
      trailing={
        <ActionPill
          actionKind="open"
          label={t(COPY.githubBadge, locale)}
          ariaLabel={t(COPY.githubTooltip, locale)}
          tooltipPlacement="bottom"
          tooltipAlign="end"
          brandKey="github"
          href={GITHUB_PROFILE_URL}
          target="_blank"
        />
      }
    >
      <div className={stackStyle}>
        {activity !== undefined && <ContributionHeatmap activity={activity} locale={locale} />}
        <h3 className={typography({ role: "label" })}>{t(COPY.latestHeading, locale)}</h3>
        <ul className="pig-tech-repoList">
          {projects.map((repo) => (
            <RepoRow key={repo.id} repo={repo} locale={locale} />
          ))}
        </ul>
        {renderProfileFooter(t(COPY.ctaLabel, locale))}
      </div>
    </WindowCard>
  );
}
