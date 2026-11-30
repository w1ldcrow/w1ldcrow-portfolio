"use client";

import { useEffect, useRef } from "react";
import { me } from "../_lib/site";

const LINKS = [
  ["#work", "Work", "第一話"],
  ["#projects", "Projects", "第二話"],
  ["#contact", "Contact", "最終話"],
];

export default function Nav() {
  const navRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDialogElement | null>(null);
  const close = () => menuRef.current?.close();

  useEffect(() => {
    const nav = navRef.current!;
    const top = document.getElementById("top")!;
    const past = new IntersectionObserver(([entry]) => nav.toggleAttribute("data-solid", !entry.isIntersecting), {
      rootMargin: "-56px 0px 0px",
    });
    past.observe(top);
    const toggle = nav.querySelector(".nav-toggle")!;
    const onResize = () => toggle.getClientRects().length || menuRef.current?.close();
    window.addEventListener("resize", onResize);
    return () => {
      past.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <nav ref={navRef} className="nav" aria-label="Main">
        <a href="#top">
          <b lang="ja">烏</b> {me.handle}
        </a>
        {LINKS.map(([href, name]) => (
          <a key={href} className="nav-link" href={href}>
            {name}
          </a>
        ))}
        <button
          type="button"
          className="nav-toggle"
          aria-haspopup="dialog"
          onClick={() => menuRef.current?.showModal()}
        >
          Menu
        </button>
      </nav>
      <dialog ref={menuRef} className="menu" aria-label="Menu" data-lenis-prevent>
        <button type="button" className="nav-toggle" onClick={close}>
          Close
        </button>
        <ul>
          {LINKS.map(([href, name, chapter]) => (
            <li key={href}>
              <a href={href} onClick={close}>
                <span lang="ja" aria-hidden>
                  {chapter}
                </span>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
