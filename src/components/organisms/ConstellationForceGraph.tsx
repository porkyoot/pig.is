import { useStore } from "@nanostores/react";
import { useCallback, useEffect, useState } from "react";
import {
  type ConstellationEntry,
  type ConstellationGraphNode,
  resolveSatelliteAction,
} from "../../domain/constellationGraph";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { $locale, $theme, initUiStore, type LocalizedString, t } from "../../stores/uiStore";
import { Button } from "../atoms/Button";
import { ConstellationCanvasStage } from "../molecules/ConstellationCanvasStage";
import { ConstellationListView } from "../molecules/ConstellationListView";
import { WindowCard } from "./WindowCard";

const WINDOW_TITLE: LocalizedString = {
  fr: "constellation.exe",
  en: "constellation.exe",
};

const SUBTITLE_COPY: LocalizedString = {
  fr: "Constellation interactive @porkyoot",
  en: "Interactive @porkyoot constellation",
};

const LIST_TOGGLE_LABEL: LocalizedString = { fr: "Liste", en: "List" };
const GRAPH_TOGGLE_LABEL: LocalizedString = { fr: "Graphe", en: "Graph" };
const TOGGLE_ARIA: LocalizedString = {
  fr: "Basculer entre la vue graphe et la vue liste",
  en: "Toggle between graph view and list view",
};
const HINT_COPY: LocalizedString = {
  fr: "Survole une bulle pour la figer, puis clique pour ouvrir ou copier.",
  en: "Hover any bubble to freeze it, then click to open or copy.",
};
const COPIED_PREFIX: LocalizedString = { fr: "Copié :", en: "Copied:" };

const TOAST_MS = 2600;

function useAutoDismissToast() {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return { toast, showToast: setToast };
}

function executeSatelliteAction(
  node: ConstellationGraphNode,
  locale: Locale,
  onCopy: (text: string, label: string) => void,
) {
  const action = resolveSatelliteAction(node);
  if (action.kind === "copy") {
    onCopy(action.text, t(node.label, locale));
    return;
  }
  if (action.kind === "external") {
    window.open(action.url, "_blank", "noopener,noreferrer");
    return;
  }
  if (action.kind === "internal") {
    window.location.assign(action.url);
  }
}

function renderViewToggle(viewMode: "graph" | "list", locale: Locale, onToggle: () => void) {
  return (
    <Button
      label={t(viewMode === "graph" ? LIST_TOGGLE_LABEL : GRAPH_TOGGLE_LABEL, locale)}
      ariaLabel={t(TOGGLE_ARIA, locale)}
      variant="candy"
      className="hub-constellation__viewToggle"
      iconName={viewMode === "graph" ? "view_list" : "hub"}
      onClick={onToggle}
    />
  );
}

function renderConstellationBody(args: {
  readonly viewMode: "graph" | "list";
  readonly entries: readonly ConstellationEntry[];
  readonly locale: Locale;
  readonly theme: "light" | "dark";
  readonly onCopyText: (text: string, label: string) => void;
}) {
  if (args.viewMode === "list") {
    return <ConstellationListView entries={args.entries} locale={args.locale} onCopyText={args.onCopyText} />;
  }
  return (
    <>
      <ConstellationCanvasStage
        entries={args.entries}
        locale={args.locale}
        theme={args.theme}
        onSelectNode={(node) => executeSatelliteAction(node, args.locale, args.onCopyText)}
      />
      <p className="hub-constellation__hint">{t(HINT_COPY, args.locale)}</p>
    </>
  );
}

export function ConstellationForceGraph({
  entries,
  initialLocale,
  initialView = "graph",
}: {
  readonly entries: readonly ConstellationEntry[];
  readonly initialLocale?: Locale;
  readonly initialView?: "graph" | "list";
}) {
  const storeLocale = useStore($locale);
  const theme = useStore($theme);
  const [hydrated, setHydrated] = useState(false);
  const [viewMode, setViewMode] = useState<"graph" | "list">(initialView);
  const { toast, showToast } = useAutoDismissToast();

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  const locale: Locale = hydrated ? storeLocale : (initialLocale ?? storeLocale);
  const handleCopyText = useCallback(
    (text: string, label: string) => {
      void copyTextToClipboard(text).then((ok) => {
        if (ok) {
          showToast(`${t(COPIED_PREFIX, locale)} ${label} (${text})`);
        }
      });
    },
    [locale, showToast],
  );

  return (
    <WindowCard
      title={t(WINDOW_TITLE, locale)}
      subtitle={t(SUBTITLE_COPY, locale)}
      iconName="hub"
      tone="secondary"
      trailing={renderViewToggle(viewMode, locale, () =>
        setViewMode((prev) => (prev === "graph" ? "list" : "graph")),
      )}
    >
      {renderConstellationBody({ viewMode, entries, locale, theme, onCopyText: handleCopyText })}
      {toast !== null && (
        <output className="hub-constellation__toast" aria-live="polite">
          {toast}
        </output>
      )}
    </WindowCard>
  );
}
