"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ExchangeArrow from "@/components/Icons/ExchangeArrow";
import GithubIcon from "@/components/Icons/GitHubIcon";
import { IconBrandGithub, IconBrandLinkedin, IconMail } from "@tabler/icons-react";
import TrackedLink from "@/components/Analytics/TrackedLink";
import HamburgerIcon from "@/components/Icons/HamburgerIcon";
import ThemeAside from "@/components/ThemeSelector/ThemeAside/ThemeAside";
import styles from "./SiteFrame.module.css";

const pages = [
  { href: "/work", label: "Work" },
  { href: "/projects", label: "Projects" },
  { href: "/writing", label: "Writing" },
  { href: "/language-services", label: "KR EN", exchange: true },
  { href: "/contact", label: "Contact" }
];

export default function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [navigationOpen, setNavigationOpen] = useState(false);
  // Avoid prefetching the entire navigation on every dynamic page.
  const [intent, setIntent] = useState<string>();
  const prefetchOnIntent = (href: string) => ({
    prefetch: intent === href ? null : false,
    onPointerEnter: () => setIntent(href),
    onFocus: () => setIntent(href)
  });
  const navigationToggleRef = useRef<HTMLButtonElement>(null);
  const navigationCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!navigationOpen) return;

    const toggle = navigationToggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    navigationCloseRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavigationOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = document.querySelectorAll<HTMLElement>(
        "#site-navigation-drawer a[href], #site-navigation-drawer button:not([disabled])"
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        last.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === last) {
        first.focus();
        event.preventDefault();
      }
    };

    const media = window.matchMedia("(max-width: 767px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (!event.matches) setNavigationOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      media.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", handleKeyDown);
      toggle?.focus();
    };
  }, [navigationOpen]);

  return <>
    <ThemeAside className={pathname === "/" ? styles.homePalette : styles.paletteRail} />
    <button
      ref={navigationToggleRef}
      type="button"
      aria-label={navigationOpen ? "Close site navigation" : "Open site navigation"}
      aria-expanded={navigationOpen}
      aria-controls="site-navigation-drawer"
      className={styles.navigationToggle} data-home={pathname === "/"}
      style={{ visibility: navigationOpen ? "hidden" : undefined }}
      onClick={() => setNavigationOpen(v => !v)}
    >
      <HamburgerIcon open={navigationOpen} />
    </button>
    {navigationOpen && <button
      type="button"
      tabIndex={-1}
      aria-label="Close site navigation"
      className={styles.backdrop}
      onClick={() => setNavigationOpen(false)}
    />}
    <div className={styles.frame} data-home={pathname === "/"}>
      <aside
        id="site-navigation-drawer"
        className={styles.sidebar}
        aria-label="Profile and navigation"
        role={navigationOpen ? "dialog" : undefined}
        aria-modal={navigationOpen || undefined}
        data-open={navigationOpen}
      >
        <button
          ref={navigationCloseRef}
          type="button"
          aria-label="Close site navigation"
          className={styles.drawerClose}
          onClick={() => setNavigationOpen(false)}
        >
          <HamburgerIcon open />
        </button>
        <div className={styles.profile}>
          <Link href="/" {...prefetchOnIntent("/")} aria-label="William East, home" className={styles.avatar}>
            <Image src="/images/assets/profile-portrait.png" alt="William East" fill fetchPriority="low" sizes={`(max-width: 767px) 72px, ${pathname === "/" ? 40 : 96}px`} className="object-cover object-[50%_38%]" />
          </Link>
          <div>
            <p className={styles.name}>William East</p>
            <p className={styles.bio}>AI engineer, adjunct professor, and Korean-English language services in Seoul, Korea.</p>
          </div>
        </div>
        <nav className={styles.navigation} aria-label="Primary navigation">
          {pages.map(page => {
            const active = pathname === page.href || pathname.startsWith(`${page.href}/`);
            return <Link key={page.href} href={page.href} {...prefetchOnIntent(page.href)} aria-current={active ? "page" : undefined} onClick={() => setNavigationOpen(false)}>
              {page.exchange ? <>KR <span className={styles.exchangeArrow} aria-hidden="true"><ExchangeArrow /></span> EN</> : page.label}
            </Link>;
          })}
        </nav>
        <div className={styles.socialLinks}>
        <TrackedLink href="https://github.com/wjbetech" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={styles.github} eventName="Contact Click" eventProps={{ surface: "sidebar", target: "github" }}>
          <GithubIcon className={`size-5 ${styles.desktopGithub}`} />
          <IconBrandGithub className={styles.mobileGithub} size={20} aria-hidden />
          <span>GitHub</span>
        </TrackedLink>
        <TrackedLink href="https://linkedin.com/in/wjbetech" target="_blank" rel="noopener noreferrer" className={styles.mobileSocial} eventName="Contact Click" eventProps={{ surface: "sidebar", target: "linkedin" }}>
          <IconBrandLinkedin size={20} aria-hidden /> LinkedIn
        </TrackedLink>
        <TrackedLink href="mailto:wjbetech@gmail.com" className={styles.mobileSocial} eventName="Contact Click" eventProps={{ surface: "sidebar", target: "mailto" }}>
          <IconMail size={20} aria-hidden /> Email
        </TrackedLink>
        </div>
      </aside>
      <main id="main-content" className={styles.content} data-writing={pathname === "/writing"}>{children}</main>
    </div>
  </>;
}
