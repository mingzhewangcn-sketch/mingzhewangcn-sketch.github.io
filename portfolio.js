(() => {
  const projects = [...document.querySelectorAll('[data-project]')];
  const projectLinks = [...document.querySelectorAll('[data-project-link]')];
  const sectionLinks = [...document.querySelectorAll('[data-section-link]')];
  let current = projects[0];

  function navigate(fragment, scroll = true) {
    const id = (fragment || '').replace(/^#/, '');
    const target = document.getElementById(id);
    const linkedProject = target?.closest('[data-project]');
    const project = linkedProject || current;
    const section = linkedProject && target.closest('[data-section]');

    for (const item of projects) item.hidden = item !== project;
    for (const link of projectLinks) {
      if (link.dataset.projectLink === project.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    for (const link of sectionLinks) {
      const key = link.dataset.sectionLink;
      link.href = '#' + project.id + '-' + key;
      if (section?.dataset.section === key) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    current = project;
    if (scroll) (target || project).scrollIntoView({block: 'start'});
  }

  window.addEventListener('hashchange', () => navigate(location.hash || '#' + projects[0].id));
  window.addEventListener('portfolio:navigate', event => navigate(event.detail));
  navigate(location.hash, Boolean(location.hash));
})();
