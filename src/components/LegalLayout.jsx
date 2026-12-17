import { useEffect, useState } from "react";
import Animate, { AnimateGroup } from "./Animate";

/**
 * Shared layout: "On this page" sidebar + numbered sections + contact box.
 * Props:
 *  sections  – [{ id, title, body }]  (body can be a string or JSX)
 *  crossLink – { label, href }        (link at the bottom of the sidebar)
 *  contact   – { text, linkLabel, href }
 */
export default function LegalLayout({ sections, crossLink, contact }) {
  const [active, setActive] = useState(sections[0].id);

  // Darken the sidebar item for the section currently in view
  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -65% 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="w-full h-auto py-25 flex justify-center items-center bg-[#FFFFFF]">
      <AnimateGroup stagger={70} variant="fade-up" className="w-[90%] max-w-400  grid gap-8 font-outfit md:grid-cols-[230px_1fr] md:gap-10 ">
        {/* Sidebar */}
        <Animate className="md:sticky md:top-24 md:self-start">
          <nav
            aria-label="On this page"
            className="rounded-[12px] bg-[#F7F7FD] p-5  flex flex-col gap-3"
          >
            <p className=" text-[11px] font-semibold font-outfit uppercase tracking-wide text-[#4C3FF0]">
              ON THIS PAGE
            </p>

            <div className="w-full flex flex-col gap-3 list-none">
              {sections.map((s, i) => {
                const isActive = active === s.id;
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className="flex items-baseline gap-2 text-[12px] leading-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                      <span className="w-4 shrink-0 font-outfit text-[12px] font-semibold text-[#4C3FF0]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`transition-colors font-medium font-outfit hover:text-slate-900 ${isActive
                            ? "font-semibold text-[#191C29]"
                            : "text-slate-600"
                          }`}
                      >
                        {s.title}
                      </span>
                    </a>
                  </li>
                );
              })}
            </div>

            <div className="w-full border-t border-solid border-[#E4E5EF]"></div>

            <a
              href={crossLink.href}
              className="mt-4 inline-block text-[13px] font-outfit font-semibold text-[#4C3FF0] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {crossLink.label} →
            </a>
          </nav>
        </Animate>

        {/* Content */}
        <Animate>
          <div className="space-y-8">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24 flex flex-col gap-3 py-5.5 border-b border-solid border-[#E4E5EF]">
                <h2 className="text-[20px] font-semibold leading-7 text-[#191C29] font-outfit">
                  {String(i + 1).padStart(2, "0")} / {s.title}
                </h2>
                <div className="mt-1.5 text-[14px] leading-7 text-[#636878]">
                  {s.body}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-8 rounded-md bg-[#eef0fd] px-4 py-2.5 text-[12px] text-slate-600">
            {contact.text}{" "}
            <a
              // href={contact.href}
              onClick={() => navigate("contact")}
              className="cursor-pointer font-semibold text-indigo-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {contact.linkLabel}.
            </a>
          </div>
        </Animate>
      </AnimateGroup>
    </div>
  );
}
