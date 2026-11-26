
import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";

import MissYouFlow from "./components/MissYouFlow";

import {
  defaultMissYouData,
  MISS_YOU_THEMES,
  DEFAULT_THEME,
} from "./data/defaultMissYouData";

import "./MissYou.css";

const mergeData = (data) => {
  const filled = Object.entries(data || {}).filter(
    ([, value]) =>
      value !== undefined &&
      value !== null &&
      value !== ""
  );

  return {
    ...defaultMissYouData,
    ...Object.fromEntries(filled),
  };
};

export default function MissYou() {
  const location = useLocation();
  const { shareToken } = useParams();

  const isPreview = location.pathname === "/miss-you-preview";

  const [giftData, setGiftData] = useState(null);
  const [loading, setLoading] = useState(!isPreview);
  const [error, setError] = useState("");

  // Preview mode: read customized data from checkout navigation state.
  useEffect(() => {
    if (!isPreview) return;

    const gift = location.state?.gift;

    const customData =
      location.state?.customData ||
      gift?.customData;

    if (customData) {
      setGiftData(customData);
    } else {
      setGiftData(defaultMissYouData);
    }

    setLoading(false);
  }, [isPreview, location.state]);

  // Shared gift mode: fetch saved gift using its share token.
  useEffect(() => {
    if (isPreview || !shareToken) return;

    const controller = new AbortController();

    const fetchGift = async () => {
      try {
        setLoading(true);
        setError("");

        const baseURL = (
          import.meta.env.VITE_API_URL || ""
        ).replace(/\/+$/, "");

        if (!baseURL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(
          `${baseURL}/api/gifts/${encodeURIComponent(shareToken)}`,
          {
            method: "GET",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load this gift."
          );
        }

        const gift = result.gift;

        if (gift?.templateId !== "miss-you") {
          throw new Error("Invalid gift template.");
        }

        if (!gift?.customData) {
          throw new Error("Gift customization data not found.");
        }

        setGiftData(gift.customData);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchGift();

    return () => controller.abort();
  }, [isPreview, shareToken]);

  const merged = useMemo(
    () => mergeData(giftData),
    [giftData]
  );

  const theme =
    MISS_YOU_THEMES[merged.theme] ||
    MISS_YOU_THEMES[DEFAULT_THEME];

  const style = useMemo(() => {
    const variables = {
      colorScheme: theme.scheme,
    };

    for (const [key, value] of Object.entries(theme.vars)) {
      variables[`--my-${key}`] = value;
    }

    return variables;
  }, [theme]);

  if (loading) {
    return (
      <div className="my-root" style={style}>
        <p className="my-sub">Loading your gift... ❤️</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-root" style={style}>
        <p className="my-sub">{error}</p>
      </div>
    );
  }

  return (
    <div className="my-root" style={style}>
      <MissYouFlow data={merged} theme={theme} />
    </div>
  );
}
