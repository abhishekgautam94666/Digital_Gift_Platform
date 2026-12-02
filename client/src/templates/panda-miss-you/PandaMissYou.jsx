// Panda template: Fetch saved gift and merge its customization data
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useLocation, useParams } from "react-router-dom";

import PandaMissYouFlow from "./PandaMissYouFlow";
import defaultPandaMissYouData from "./defaultPandaMissYouData";
import "./PandaMissYou.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const PandaMissYou = ({ customData = {} }) => {
  const { shareToken } = useParams();
  const location = useLocation();

  const [fetchedGift, setFetchedGift] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [giftError, setGiftError] = useState("");

  // Fetch saved gift when opening a public share link
  useEffect(() => {
    if (!shareToken) return;

    const controller = new AbortController();

    const fetchGift = async () => {
      try {
        setIsLoading(true);
        setGiftError("");

        const response = await axios.get(
          `${API_URL}/api/gifts/${shareToken}`,
          { signal: controller.signal }
        );

        setFetchedGift(response.data.gift);
      } catch (error) {
        if (error.code === "ERR_CANCELED") return;

        setGiftError(
          error.response?.data?.message || "Gift not found"
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchGift();

    return () => controller.abort();
  }, [shareToken]);

  // Use fetched gift for shared links, or navigation state for preview
  const gift = fetchedGift ?? location.state?.gift;

  // Get Panda-specific customization data
  const data = useMemo(() => {
    const savedPandaData =
      location.state?.customData?.pandaMissYou ??
      gift?.customData?.pandaMissYou ??
      customData?.pandaMissYou ??
      customData;

    return {
      ...defaultPandaMissYouData,
      ...savedPandaData,

      recipientName:
        savedPandaData?.recipientName ??
        gift?.recipientName ??
        location.state?.recipientName ??
        defaultPandaMissYouData.recipientName,

      senderName:
        savedPandaData?.senderName ??
        gift?.yourName ??
        location.state?.yourName ??
        defaultPandaMissYouData.senderName,

      theme: {
        ...defaultPandaMissYouData.theme,
        ...savedPandaData?.theme,
      },

      images: {
        ...defaultPandaMissYouData.images,
        ...savedPandaData?.images,
      },

      intro: {
        ...defaultPandaMissYouData.intro,
        ...savedPandaData?.intro,
      },

      rain: {
        ...defaultPandaMissYouData.rain,
        ...savedPandaData?.rain,
      },

      tears: {
        ...defaultPandaMissYouData.tears,
        ...savedPandaData?.tears,
      },

      memories: {
        ...defaultPandaMissYouData.memories,
        ...savedPandaData?.memories,
        items:
          savedPandaData?.memories?.items ??
          defaultPandaMissYouData.memories?.items,
      },

      meter: {
        ...defaultPandaMissYouData.meter,
        ...savedPandaData?.meter,
      },

      letter: {
        ...defaultPandaMissYouData.letter,
        ...savedPandaData?.letter,
      },

      night: {
        ...defaultPandaMissYouData.night,
        ...savedPandaData?.night,
      },

      final: {
        ...defaultPandaMissYouData.final,
        ...savedPandaData?.final,
      },
    };
  }, [gift, location.state, customData]);

  if (isLoading) {
    return <div className="text-center py-10">Loading your gift...</div>;
  }

  if (giftError) {
    return <div className="text-center py-10">{giftError}</div>;
  }

  return <PandaMissYouFlow data={data} />;
};

export default PandaMissYou;