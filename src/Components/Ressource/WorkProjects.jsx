import React, { useState } from "react";

const DEFAULT_THEME = {
  bg: "#1e293b",
  surface: "#1a2332",
  primary: "#3b82f6",
  accent: "#6366f1",
  text: "#ffffff",
  muted: "#94a3b8",
  font: "inherit",
  palette: [],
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
      <div className="project-logo">
        <img
          src={project.logo}
          alt={`${project.name} logo`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }
  return <div className="project-logo project-monogram">{getInitials(project.name)}</div>;
}

function WorkProjects({ projectsData }) {
  return (
    <div className="projects-grid">
      {projectsData.map((project, index) => {
        const theme = { ...DEFAULT_THEME, ...project.theme };
        const style = {
          "--p-bg": theme.bg,
          "--p-surface": theme.surface,
          "--p-primary": theme.primary,
          "--p-accent": theme.accent,
          "--p-text": theme.text,
          "--p-muted": theme.muted,
          "--p-font": theme.font,
        };

        return (
          <article key={project.name} className="project-card" style={style}>
            <div className="project-card-top">
              <ProjectLogo project={project} />
              <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
            </div>

            <span className="project-category">{project.category}</span>
            <h2 className="project-title">{project.name}</h2>
            <p className="project-role">{project.role}</p>

            <ul className="project-services">
              {project.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>

            <div className="project-footer">
              {theme.palette.length > 0 && (
                <div className="project-palette" aria-label="Brand color palette">
                  {theme.palette.map((color) => (
                    <span key={color} className="project-swatch" style={{ background: color }} title={color} />
                  ))}
                </div>
              )}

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
