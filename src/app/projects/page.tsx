'use client';

import { useState, useEffect } from 'react';
import { FolderKanban } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  path: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => res.json())
      .then((data) => {
        setProjects(data.projects || []);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>📁 Projects</h1>
        <p>Your BFD projects from echomind.config.json</p>
      </div>

      {loading ? (
        <div className="empty-state"><p>Loading...</p></div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <FolderKanban />
          <h3>No projects configured</h3>
          <p>Add projects to echomind.config.json</p>
        </div>
      ) : (
        <div className="grid-2">
          {projects.map((project) => (
            <div key={project.id} className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{project.name}</h3>
              <p className="text-xs text-muted">{project.path}</p>
              <span className="tag tag-default mt-sm" style={{ display: 'inline-block' }}>
                {project.id}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
