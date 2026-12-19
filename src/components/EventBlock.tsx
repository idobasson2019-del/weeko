import type { CSSProperties } from "react";
import type { WeekoEvent } from "../types";
import { readableTextColor } from "../lib/colors";

interface Props {
  event: WeekoEvent;
  style: CSSProperties;
  compact?: boolean;
  isStart: boolean;
  isEnd: boolean;
  onPointerDownMove: (e: React.PointerEvent, event: WeekoEvent) => void;
  onPointerDownResize: (e: React.PointerEvent, event: WeekoEvent) => void;
  onClick: (event: WeekoEvent) => void;
  ghost?: boolean;
}

export default function EventBlock({
  event,
  style,
  compact,
  isStart,
  isEnd,
  onPointerDownMove,
  onPointerDownResize,
  onClick,
  ghost,
}: Props) {
  const textColor = readableTextColor(event.color);
  const heightPx = typeof style.height === "number" ? style.height : parseFloat(String(style.height ?? 0));

  return (
    <div
      className="group absolute overflow-hidden rounded-md px-1.5 py-0.5 text-right shadow-sm"
      style={{
        ...style,
        background: event.color,
        color: textColor,
        opacity: ghost ? 0.55 : 1,
        cursor: ghost ? "grabbing" : "pointer",
        touchAction: "none",
        borderTopLeftRadius: isStart ? 6 : 2,
        borderTopRightRadius: isStart ? 6 : 2,
        borderBottomLeftRadius: isEnd ? 6 : 2,
        borderBottomRightRadius: isEnd ? 6 : 2,
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).dataset.handle) return;
        onPointerDownMove(e, event);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(event);
      }}
    >
      <div className="pointer-events-none select-none text-[11px] font-semibold leading-tight">
        {event.title}
      </div>
      {heightPx > 30 && (
        <div dir="ltr" className="pointer-events-none select-none text-right text-[10px] opacity-85">
          {isStart ? event.startTime : "⟵"} – {isEnd ? event.endTime : "⟶"}
        </div>
      )}
      {!compact && isEnd && (
        <div
          data-handle="resize"
          onPointerDown={(e) => {
            e.stopPropagation();
            onPointerDownResize(e, event);
          }}
          className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100"
          style={{ background: "rgba(0,0,0,0.15)" }}
        />
      )}
    </div>
  );
}
