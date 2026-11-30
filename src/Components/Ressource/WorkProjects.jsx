import React, { useState, useRef, useLayoutEffect } from "react";

const VISIBLE_PROJECTS = 3;

const DEFAULT_THEME = {
  bg: "#1e293b",
  surface: "#1a2332",
  primary: "#3b82f6",
  accent: "#6366f1",
  font: "inherit",
};

function getHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getInitials(name) {
  return name
    .replace(/\(.*?\)/g, "")
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

// Shows the client's logo, or a monogram in the brand colors if there is none / it fails to load
function ProjectLogo({ project }) {
  const [failed, setFailed] = useState(false);

  if (project.logo && !failed) {
    return (
      <img
        className="project-logo"
        src={project.logo}
        alt={`${project.name} logo`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    );
  }
  return <div className="project-monogram">{getInitials(project.name)}</div>;
}

function WorkProjects({ projectsData }) {
  const listRef = useRef(null);
  const [maxHeight, setMaxHeight] = useState(null);

  // Limit the list height to the first 3 cards; the rest is reachable by scrolling
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const cards = list.children;
      if (cards.length <= VISIBLE_PROJECTS) {
        setMaxHeight(null);
        return;
      }
      const last = cards[VISIBLE_PROJECTS - 1];
      const paddingBottom = parseFloat(getComputedStyle(list).paddingBottom) || 0;
      setMaxHeight(last.offsetTop + last.offsetHeight - list.offsetTop + paddingBottom);
    };

    measure();
    const observer = new ResizeObserver(measure);
    Array.from(list.children).forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [projectsData]);

  return (
    <div
      className="projects-list"
      ref={listRef}
      style={maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}
    >
      {projectsData.map((project) => {
        const theme = { ...DEFAULT_THEME, ...project.theme };
        const style = {
          "--p-bg": theme.bg,
          "--p-surface": theme.surface,
          "--p-primary": theme.primary,
          "--p-accent": theme.accent,
          "--p-highlight": theme.highlight || theme.primary,
          "--p-font": theme.font,
        };

        return (
          <article key={project.name} className="project-card" style={style}>
            {/* Brand panel: the project's own background colors and logo */}
            <div className="project-brand">
              <ProjectLogo project={project} />
            </div>

            <div className="project-body">
              <span className="project-category">{project.category}</span>
              <h2 className="project-title">{project.name}</h2>
              <p className="project-role">{project.role}</p>

              <ul className="project-services">
                {project.services.map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>

              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link"
                >
                  {getHost(project.url)}
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default WorkProjects;
