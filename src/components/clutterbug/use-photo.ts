import { useEffect, useState } from "react";
import { getPhoto } from "@/lib/clutterbug/photos";
import { STARTER_MISSIONS } from "@/lib/clutterbug/game";
import { useGame } from "./game-context";

export function usePhoto(id: string, side: "before" | "after", revision = 0) {
  const { mode } = useGame();
  const sample =
    mode === "demo"
      ? STARTER_MISSIONS.find((item) => item.id === id)?.samplePhotos?.[side]
      : undefined;
  const [url, setUrl] = useState("");
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setUrl("");
    if (!id || sample) return;
    getPhoto(mode, id, side)
      .then((blob) => {
        if (blob && active) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      })
      .catch(() => {
        if (active) setUrl("");
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mode, id, side, revision, sample]);
  return sample ?? url;
}
