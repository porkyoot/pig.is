import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GithubActivitySummary } from "../../domain/githubActivity";
import type { TechEnrichedProject } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { resolveLanguageIconId } from "../../tokens/languageIcons";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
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
    <div className="hub-profile__chipsRow">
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
        <strong className={typography({ role: "label" })}>{`@${activity.username}`}</strong>
        <span className={`${typography({ role: "mono" })} ${mutedStyle}`}>
          {`${String(activity.totalContributions)} ${t(COPY.contribSuffix, locale)}`}
        </span>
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
  return (
    <li className="pig-tech-repoCard">
      <header className={topRowStyle}>
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="pig-tech-repoLink">
          <strong className={typography({ role: "title" })}>{repo.repoName}</strong>
        </a>
        <RepoMetaStats stars={repo.stars} updatedAt={repo.updatedAt} prefix={t(COPY.updatedPrefix, locale)} />
      </header>
      <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(repo.summary, locale)}</p>
      <RepoLanguageList repoId={repo.id} languages={repo.languages} />
    </li>
  );
}

function renderGithubHeaderAction(locale: Locale) {
  const tip = t(COPY.githubTooltip, locale);
  return (
    <ActionTooltip text={tip} placement="bottom">
      <a
        href={GITHUB_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="pig-banner-action"
        data-tone="secondary"
        aria-label={tip}
      >
        <BrandIcon brandKey="github" size="sm" />
        <span>{t(COPY.githubBadge, locale)}</span>
      </a>
    </ActionTooltip>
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
      trailing={renderGithubHeaderAction(locale)}
    >
      <div className={stackStyle}>
        {activity !== undefined && <ContributionHeatmap activity={activity} locale={locale} />}
        <h3 className={typography({ role: "label" })}>{t(COPY.latestHeading, locale)}</h3>
        <ul className="pig-tech-repoList">
          {projects.map((repo) => (
            <RepoRow key={repo.id} repo={repo} locale={locale} />
          ))}
        </ul>
        <a href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer" className="pig-tech-githubBtn">
          <BrandIcon brandKey="github" size="sm" />
          <span>{t(COPY.ctaLabel, locale)}</span>
          <Icon name="open_in_new" size="sm" />
        </a>
      </div>
    </WindowCard>
  );
}
