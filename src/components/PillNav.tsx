import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Menu, X } from "lucide-react";

export type PillNavItem = {
  label: string;
  href: string;
  ariaLabel?: string;
};

export interface PillNavProps {
  logo: React.ReactNode | string;
  logoAlt?: string;
  items: PillNavItem[];
  activeHref?: string;
  className?: string;
  ease?: string;
  baseColor?: string;
  pillColor?: string;
  hoveredPillTextColor?: string;
  pillTextColor?: string;
  activePillColor?: string;
  activePillTextColor?: string;
  onItemClick?: (item: PillNavItem, index: number) => void;
  onMobileMenuClick?: () => void;
  initialLoadAnimation?: boolean;
}

export const PillNav: React.FC<PillNavProps> = ({
  logo,
  logoAlt = "VOLTIX",
  items,
  activeHref,
  className = "",
  ease = "power3.out",
  baseColor = "#0f172a",
  pillColor = "#162238",
  hoveredPillTextColor = "#22d3ee",
  pillTextColor = "#cbd5e1",
  activePillColor = "#22d3ee",
  activePillTextColor = "#070b14",
  onItemClick,
  onMobileMenuClick,
  initialLoadAnimation = true,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const circleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const tlRefs = useRef<Array<gsap.core.Timeline | null>>([]);
  const activeTweenRefs = useRef<Array<gsap.core.Tween | null>>([]);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const logoTweenRef = useRef<gsap.core.Tween | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const navItemsRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);

  const renderLogo = () => {
    if (typeof logo === "string") {
      return (
        <div ref={logoWrapRef} className="flex items-center justify-center">
          <img
            src={logo}
            alt={logoAlt}
            className="h-6 w-6 object-contain pointer-events-none"
          />
        </div>
      );
    }
    return (
      <div ref={logoWrapRef} className="flex items-center justify-center">
        {logo}
      </div>
    );
  };

  useEffect(() => {
    const layout = () => {
      circleRefs.current.forEach((circle, index) => {
        if (!circle?.parentElement) return;

        const pill = circle.parentElement as HTMLElement;
        const rect = pill.getBoundingClientRect();
        const { width: w, height: h } = rect;
        if (w === 0 || h === 0) return;

        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 2;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        const originY = D - delta;

        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, {
          xPercent: -50,
          scale: 0,
          transformOrigin: `50% ${originY}px`,
        });

        const label = pill.querySelector<HTMLElement>(".pill-label");
        const hoverLabel = pill.querySelector<HTMLElement>(".pill-label-hover");

        if (label) gsap.set(label, { y: 0 });
        if (hoverLabel) gsap.set(hoverLabel, { y: h + 12, opacity: 0 });

        tlRefs.current[index]?.kill();
        const tl = gsap.timeline({ paused: true });

        tl.to(
          circle,
          {
            scale: 1.2,
            xPercent: -50,
            duration: 0.7,
            ease,
            overwrite: "auto",
          },
          0
        );

        if (label) {
          tl.to(
            label,
            {
              y: -(h + 8),
              duration: 0.55,
              ease,
              overwrite: "auto",
            },
            0
          );
        }

        if (hoverLabel) {
          gsap.set(hoverLabel, { y: Math.ceil(h + 20), opacity: 0 });
          tl.to(
            hoverLabel,
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease,
              overwrite: "auto",
            },
            0
          );
        }

        tlRefs.current[index] = tl;
      });
    };

    layout();

    const onResize = () => layout();
    window.addEventListener("resize", onResize);

    if (document.fonts) {
      document.fonts.ready.then(layout).catch(() => {});
    }

    if (initialLoadAnimation) {
      const logoEl = logoRef.current;
      const navItems = navItemsRef.current;

      if (logoEl) {
        gsap.set(logoEl, { scale: 0, opacity: 0 });
        gsap.to(logoEl, {
          scale: 1,
          opacity: 1,
          duration: 0.7,
          ease: "back.out(1.7)",
        });
      }

      if (navItems) {
        const listItems = navItems.querySelectorAll("li");
        gsap.set(listItems, { opacity: 0, x: -16 });
        gsap.to(listItems, {
          opacity: 1,
          x: 0,
          duration: 0.5,
          stagger: 0.04,
          ease: "power2.out",
          delay: 0.15,
        });
      }
    }

    return () => {
      window.removeEventListener("resize", onResize);
      tlRefs.current.forEach((tl) => tl?.kill());
    };
  }, [items, ease, initialLoadAnimation]);

  const handleEnter = (i: number) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(tl.duration(), {
      duration: 0.35,
      ease,
      overwrite: "auto",
    });
  };

  const handleLeave = (i: number) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(0, {
      duration: 0.28,
      ease,
      overwrite: "auto",
    });
  };

  const handleLogoEnter = () => {
    const img = logoWrapRef.current;
    if (!img) return;
    logoTweenRef.current?.kill();
    logoTweenRef.current = gsap.to(img, {
      rotate: 360,
      duration: 0.8,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
      onComplete: () => {
        gsap.set(img, { rotate: 0 });
      },
    });
  };

  const toggleMobileMenu = () => {
    const newState = !isMobileMenuOpen;
    setIsMobileMenuOpen(newState);

    const menu = mobileMenuRef.current;
    if (menu) {
      if (newState) {
        gsap.set(menu, { display: "block", opacity: 0, y: -14 });
        gsap.to(menu, {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: "power3.out",
        });
      } else {
        gsap.to(menu, {
          opacity: 0,
          y: -14,
          duration: 0.22,
          ease: "power3.in",
          onComplete: () => {
            gsap.set(menu, { display: "none" });
          },
        });
      }
    }
    onMobileMenuClick?.();
  };

  const cssVars = {
    "--base": baseColor,
    "--pill-bg": pillColor,
    "--hover-text": hoveredPillTextColor,
    "--pill-text": pillTextColor,
    "--nav-h": "44px",
    "--pill-pad-x": "14px",
    "--pill-gap": "5px",
  } as React.CSSProperties;

  return (
    <div className={`relative z-30 ${className}`} style={cssVars}>
      <nav
        className="flex w-full items-center justify-between gap-2.5 lg:justify-end"
        aria-label="Category Pill Navigation"
      >
        {/* Rotating Logo Trigger */}
        <div
          ref={logoRef}
          onMouseEnter={handleLogoEnter}
          className="shrink-0"
        >
          <a
            href={items[0]?.href || "#catalog"}
            onClick={(e) => {
              if (onItemClick && items[0]) {
                e.preventDefault();
                onItemClick(items[0], 0);
              }
            }}
            aria-label={logoAlt}
            className="flex items-center justify-center rounded-full border border-slate-700/70 transition-transform hover:scale-105 active:scale-95"
            style={{
              width: "var(--nav-h)",
              height: "var(--nav-h)",
              background: "var(--base)",
              color: "#22d3ee",
            }}
          >
            {renderLogo()}
          </a>
        </div>

        {/* Desktop Pill Bar */}
        <div
          ref={navItemsRef}
          className="hidden items-center rounded-full border border-slate-800 px-1.5 lg:flex"
          style={{
            height: "var(--nav-h)",
            background: "var(--base)",
          }}
        >
          <ul
            role="menubar"
            className="m-0 flex h-full list-none items-stretch p-0"
            style={{ gap: "var(--pill-gap)" }}
          >
            {items.map((item, i) => {
              const isActive = activeHref === item.href;

              const pillStyle: React.CSSProperties = {
                background: isActive ? activePillColor : "var(--pill-bg)",
                color: isActive ? activePillTextColor : "var(--pill-text)",
                paddingLeft: "var(--pill-pad-x)",
                paddingRight: "var(--pill-pad-x)",
              };

              return (
                <li key={item.href} role="none" className="flex items-center">
                  <a
                    role="menuitem"
                    href={item.href}
                    onClick={(e) => {
                      if (onItemClick) {
                        e.preventDefault();
                        onItemClick(item, i);
                      }
                    }}
                    className="relative box-border inline-flex h-[calc(var(--nav-h)-10px)] cursor-pointer items-center justify-center self-center overflow-hidden rounded-full text-xs font-semibold uppercase tracking-wider no-underline transition-colors duration-200 hover:z-10"
                    style={pillStyle}
                    aria-label={item.ariaLabel || item.label}
                    aria-current={isActive ? "page" : undefined}
                    onMouseEnter={() => {
                      if (!isActive) handleEnter(i);
                    }}
                    onMouseLeave={() => {
                      if (!isActive) handleLeave(i);
                    }}
                  >
                    <span
                      className="hover-circle pointer-events-none absolute bottom-0 left-1/2 z-[1] block rounded-full"
                      style={{
                        background: "var(--base)",
                        willChange: "transform",
                      }}
                      aria-hidden="true"
                      ref={(el) => {
                        circleRefs.current[i] = el;
                      }}
                    />
                    <span className="label-stack relative z-[2] inline-block overflow-hidden py-1 leading-none">
                      <span
                        className="pill-label relative z-[2] inline-block"
                        style={{ willChange: "transform" }}
                      >
                        {item.label}
                      </span>
                      <span
                        className="pill-label-hover absolute left-0 top-1 z-[3] inline-block w-full text-center"
                        style={{
                          color: "var(--hover-text)",
                          willChange: "transform, opacity",
                        }}
                        aria-hidden="true"
                      >
                        {item.label}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Mobile / Tablet Category Toggle */}
        <button
          type="button"
          onClick={toggleMobileMenu}
          aria-label="Toggle category menu"
          aria-expanded={isMobileMenuOpen}
          className="flex items-center gap-2 rounded-full border border-slate-800 px-4 text-xs font-bold uppercase tracking-wider text-slate-200 transition-transform active:scale-95 lg:hidden"
          style={{
            height: "var(--nav-h)",
            background: "var(--base)",
          }}
        >
          <span>Categories</span>
          {isMobileMenuOpen ? <X className="h-4 w-4 text-cyan-400" /> : <Menu className="h-4 w-4 text-cyan-400" />}
        </button>
      </nav>

      {/* Mobile / Tablet Dropdown */}
      <div
        ref={mobileMenuRef}
        className="absolute left-0 right-0 top-full z-40 mt-2 hidden overflow-hidden rounded-2xl border border-slate-800 shadow-2xl lg:hidden"
        style={{ background: "var(--base)" }}
      >
        <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-2.5 sm:grid-cols-4">
          {items.map((item, i) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    if (onItemClick) {
                      e.preventDefault();
                      onItemClick(item, i);
                    }
                    setIsMobileMenuOpen(false);
                    if (mobileMenuRef.current) {
                      gsap.set(mobileMenuRef.current, { display: "none" });
                    }
                  }}
                  className={`block rounded-xl px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isActive
                      ? "bg-cyan-400 text-slate-950"
                      : "bg-[#162238] text-slate-300 hover:text-cyan-300"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default PillNav;
