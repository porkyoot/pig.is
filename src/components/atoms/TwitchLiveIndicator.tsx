import { useEffect, useState } from "react";

const TWITCH_URL = "https://twitch.tv/porkyoot";

function readLiveFlag(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }
  const record = payload as Record<string, unknown>;
  return record.live === true || record.isLive === true;
}

export function TwitchLiveIndicator() {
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

  const label = isLive ? "LIVE ON TWITCH" : "OFFLINE";

  return (
    <a
      href={TWITCH_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="candy-sidebar__livePill"
      data-live={isLive ? "true" : "false"}
      aria-label={isLive ? "Twitch live now — open channel" : "Twitch currently offline — open channel"}
    >
      <span className="candy-sidebar__liveDot" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
