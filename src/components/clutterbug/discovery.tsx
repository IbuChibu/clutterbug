import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BUGS } from "@/lib/clutterbug/game";
import { BugSprite, Garden } from "./sprites";

export function Discovery({ bug, onReturn }: { bug: (typeof BUGS)[number]; onReturn: () => void }) {
  return (
    <Dialog defaultOpen>
      <DialogContent
        className="discovery-screen translate-x-0 translate-y-0"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onReturn();
        }}
      >
        <div className="discovery-scene">
          <Garden />
          <p className="discovery-label">New discovery!</p>
          <div className="discovery-stage" aria-hidden="true">
            <div className="discovery-rays" />
            <BugSprite id={bug.id} />
            <svg viewBox="0 0 100 80" className="discovery-stars" shapeRendering="crispEdges">
              {[
                [15, 22, 1],
                [79, 11, 0.8],
                [87, 49, 1.1],
                [22, 63, 0.7],
                [5, 44, 0.45],
                [69, 68, 0.5],
              ].map(([x, y, size]) => (
                <path
                  key={x}
                  transform={`translate(${x} ${y}) scale(${size})`}
                  d="M-1 -6h2v3h2v2h3v2H3v2H1v3h-2V3h-2V1h-3v-2h3v-2h2Z"
                />
              ))}
            </svg>
          </div>
          <div className="discovery-caption">
            <p>
              Bug Dex #{String(bug.id).padStart(3, "0")} · {bug.rarity}
            </p>
            <DialogTitle>{bug.name}</DialogTitle>
            <DialogDescription>{bug.personality}</DialogDescription>
          </div>
          <DialogClose asChild>
            <Button variant="pixel" className="discovery-continue">
              See my score <ArrowRight />
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
