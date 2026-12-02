import { useLayoutEffect, useRef, type ReactNode } from "react";

export default function DashboardHeader({ children }: { children: ReactNode }) {
    const header = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        const element = header.current;
        if (!element) return;
        let frame = 0;
        function position() {
            const panel = element?.querySelector<HTMLElement>(".db-panel:popover-open");
            if (!panel) return;
            const button = Array.from(element!.querySelectorAll<HTMLButtonElement>("button[popovertarget]"))
                .find(trigger => trigger.popoverTargetElement === panel);
            if (!button) return;

            const rect = button.getBoundingClientRect();
            if (!rect.width || rect.bottom <= 0) {
                panel.hidePopover();
                return;
            }
            const gutter = 8;
            const top = Math.max(gutter, rect.bottom + gutter);
            const left = panel.classList.contains("db-nav-panel") ? rect.left : rect.right - panel.offsetWidth;
            panel.style.left = Math.max(gutter, Math.min(left, document.documentElement.clientWidth - panel.offsetWidth - gutter)) + "px";
            panel.style.top = top + "px";
            panel.style.maxHeight = Math.max(0, window.innerHeight - top - gutter) + "px";
        }
        function schedule() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(position);
        }
        element.addEventListener("beforetoggle", schedule, true);
        element.addEventListener("toggle", position, true);
        window.addEventListener("resize", schedule);
        window.addEventListener("scroll", schedule, true);
        return () => {
            cancelAnimationFrame(frame);
            element.removeEventListener("beforetoggle", schedule, true);
            element.removeEventListener("toggle", position, true);
            window.removeEventListener("resize", schedule);
            window.removeEventListener("scroll", schedule, true);
        };
    }, []);

    return <header ref={header} className="db-header">{children}</header>;
}
