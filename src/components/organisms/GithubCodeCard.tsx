import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { TechEnrichedProject } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Chip } from "../atoms/Chip";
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
  title: { fr: "github_code.exe", en: "github_code.exe" },
  subtitle: { fr: "Software & Experiments (@porkyoot)", en: "Software & Experiments (@porkyoot)" },
  ctaLabel: { fr: "Explorer @porkyoot sur GitHub", en: "Explore @porkyoot on GitHub" },
  updatedPrefix: { fr: "Màj", en: "Updated" },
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
      {languages.map((lang) => (
        <Chip key={`${repoId}-${lang}`} label={lang} iconName="code" tone="secondary" />
      ))}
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

export function GithubCodeCard({
  projects,
  initialLocale = "fr",
}: {
  readonly projects: readonly TechEnrichedProject[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="code"
      tone="secondary"
    >
      <div className={stackStyle}>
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
