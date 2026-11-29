import * as React from "react";

import { cn } from "../../lib/utils";

/** 내용이 길어지면 높이가 자동으로 늘어나는 textarea (maxHeight를 넘으면 스크롤) */
const AutoTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea"> & { maxHeight?: number }
>(({ className, maxHeight = 200, value, onChange, ...props }, ref) => {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

  const resize = React.useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    const next = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [maxHeight]);

  // 값이 바뀔 때(입력, 전송 후 초기화 등)마다 높이 다시 계산
  React.useLayoutEffect(resize, [value, resize]);

  return (
    <textarea
      ref={(el) => {
        innerRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      rows={1}
      value={value}
      onChange={onChange}
      className={cn(
        "flex min-h-10 w-full resize-none overflow-hidden rounded-md border border-input bg-background px-3 py-2 text-base leading-6 ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className,
      )}
      {...props}
    />
  );
});
AutoTextarea.displayName = "AutoTextarea";

export { AutoTextarea };
