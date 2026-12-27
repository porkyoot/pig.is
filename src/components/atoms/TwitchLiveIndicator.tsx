import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import { $locale, type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "./ActionTooltip";

const TWITCH_URL = "https://twitch.tv/porkyoot";

const COPY = {
  liveLabel: { fr: "EN LIVE", en: "LIVE ON TWITCH" },
  offlineLabel: { fr: "HORS LIGNE", en: "OFFLINE" },
  liveAria: {
    fr: "Twitch en direct — ouvrir la chaîne @porkyoot",
    en: "Twitch live now — open @porkyoot channel",
  },
  offlineAria: {
    fr: "Twitch actuellement hors ligne — ouvrir la chaîne @porkyoot",
    en: "Twitch currently offline — open @porkyoot channel",
  },
} as const satisfies Record<string, LocalizedString>;

function readLiveFlag(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }
  const record = payload as Record<string, unknown>;
  return record.live === true || record.isLive === true;
}

export function TwitchLiveIndicator() {
  const locale = useStore($locale);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const statusUrl = import.meta.env.PUBLIC_LIVE_STATUS_URL as string | undefined;
    if (!statusUrl) {
      return undefined;
    }

    const controller = new AbortController();
    fetch(statusUrl, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setIsLive(readLiveFlag(data)))
      .catch(() => setIsLive(false));

    return () => controller.abort();
  }, []);

  const label = t(isLive ? COPY.liveLabel : COPY.offlineLabel, locale);
  const aria = t(isLive ? COPY.liveAria : COPY.offlineAria, locale);

  return (
    <ActionTooltip text={aria} placement="bottom">
      {(tooltipId) => (
        <a
          href={TWITCH_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="candy-sidebar__livePill"
          data-live={isLive ? "true" : "false"}
          aria-label={aria}
          aria-describedby={tooltipId}
        >
          <span className="candy-sidebar__liveDot" aria-hidden="true" />
          <span>{label}</span>
        </a>
      )}
    </ActionTooltip>
  );
}
