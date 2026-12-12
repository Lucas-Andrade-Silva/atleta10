"use client";

import { useRef } from "react";
import styles from "@/app/landing.module.css";

export default function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const menu = useRef<HTMLDetailsElement>(null);

  function close() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <details
      className={styles.menu}
      ref={menu}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          close();
          menu.current?.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Menu"><span aria-hidden="true">☰</span></summary>
      <nav aria-label="Menu do site">
        {links.map(link => (
          <a key={link.href} href={link.href} onClick={close}>{link.label}</a>
        ))}
      </nav>
    </details>
  );
}
