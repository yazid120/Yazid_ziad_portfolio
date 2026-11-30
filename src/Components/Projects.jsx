import React, { useState, useEffect } from "react";
import axios from "axios";
import WorkProjects from "./Ressource/WorkProjects";
import config from "../config";

const Projects = function () {
  const [projectsData, setProjectsData] = useState([]);

  useEffect(() => {
    async function getProjectsApi() {
      try {
        const response = await axios.get(`${config.baseUrl}/Projects.json`);
        setProjectsData(response.data);
      } catch (error) {
        console.error(error);
      }
    }
    getProjectsApi();
  }, []);

  return (
    <>
      <h1 className="mb-4 mt-20 text-4xl tracking-tight font-extrabold text-center text-gray-900
        dark:text-white"> Projects </h1>
      <p className="projects-subtitle">
        Real-world platforms and websites delivered for clients in Algeria's innovation,
        agriculture, blue-economy and public-procurement sectors.
      </p>
      <section className="projects-section" id="section-projects">
        <WorkProjects projectsData={projectsData} />
      </section>
    </>
  );
};

export default Projects;
