import site from './config/site';
import projects from './config/projects';
// Saved admin content replaces the defaults in src/config
export function apply(c) {
  if (!c) return;
  Object.assign(site, c.site); projects.splice(0, projects.length, ...c.projects);
  dispatchEvent(new Event('content'));
}
