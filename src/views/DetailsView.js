import { createEl, formatDate, formatSalaryRange } from '../utils/format.js';

export class DetailsView {
  constructor(container) {
    this.container = container;
  }

  renderLoading() {
    if (!this.container) return;
    this.container.replaceChildren(createEl('div', 'card card--skeleton'));
  }

  renderNotFound(path = '') {
    if (!this.container) return;
    const box = createEl('div', 'state state--error');
    box.setAttribute('role', 'alert');
    box.appendChild(createEl('h2', 'details-card__h2', 'Route or Vacancy Not Found'));
    box.appendChild(createEl('p', '', `Could not resolve "${path}". Return to the job list to browse open roles.`));

    const backLink = createEl('a', 'button button--primary', 'Back to Jobs');
    backLink.href = '#/list';
    box.appendChild(backLink);
    this.container.replaceChildren(box);
  }

  renderError(message, onRetry) {
    if (!this.container) return;
    const box = createEl('div', 'state state--error');
    box.setAttribute('role', 'alert');
    box.appendChild(createEl('p', '', message));

    if (onRetry) {
      const btn = createEl('button', 'button button--secondary', 'Retry');
      btn.type = 'button';
      btn.addEventListener('click', () => onRetry());
      box.appendChild(btn);
    }
    this.container.replaceChildren(box);
  }

  renderInline(job) {
    if (!this.container) return;
    const wrap = createEl('article', 'details-card is-appearing');

    const backLink = createEl('a', 'breadcrumb__link', '← Back to Filtered List');
    backLink.href = '#/list';
    wrap.appendChild(backLink);

    const header = createEl('header', 'details-card__header');
    const badges = createEl('div', 'details-card__badges');
    const salaryStr = formatSalaryRange(job.salaryMin, job.salaryMax);
    badges.append(
      createEl('span', 'badge', job.location),
      createEl('span', 'badge badge--success', salaryStr),
    );
    header.append(badges, createEl('h2', 'details-card__title', job.title));
    wrap.appendChild(header);

    const companyLabel = job.company
      ? `${job.company.name} (${job.company.Stage} · ${job.company.size})`
      : job.companyName;

    const dl = createEl('dl', 'meta-list');
    [
      ['Company', companyLabel],
      ['Seniority', job.level.toUpperCase()],
      ['Published', formatDate(job.publishedAt)],
    ].forEach(([term, desc]) => {
      const item = createEl('div', 'meta-list__item');
      item.append(
        createEl('dt', 'meta-list__term', term),
        createEl('dd', 'meta-list__desc', desc),
      );
      dl.appendChild(item);
    });
    wrap.appendChild(dl);

    const aboutSec = createEl('section', 'details-card__section');
    aboutSec.append(
      createEl('h3', 'details-card__h2', 'About the Role'),
      createEl('p', 'details-card__text', job.summary),
    );
    wrap.appendChild(aboutSec);

    if (Array.isArray(job.responsibilities)) {
      const respSec = createEl('section', 'details-card__section');
      respSec.appendChild(createEl('h3', 'details-card__h2', 'Key Responsibilities'));
      const ul = createEl('ul', 'details-card__list');
      job.responsibilities.forEach((line) => ul.appendChild(createEl('li', '', line)));
      respSec.appendChild(ul);
      wrap.appendChild(respSec);
    }

    if (Array.isArray(job.reviews) && job.reviews.length > 0) {
      const revSec = createEl('section', 'details-card__section');
      revSec.appendChild(createEl('h3', 'details-card__h2', 'Team Notes'));
      const ul = createEl('ul', 'details-card__list');
      job.reviews.forEach((rev) => {
        ul.appendChild(createEl('li', '', `"${rev.text}" — ${rev.author}`));
      });
      revSec.appendChild(ul);
      wrap.appendChild(revSec);
    }

    const actions = createEl('div', 'filters__actions');
    const applyBtn = createEl('a', 'button button--primary', 'Apply for this Role');
    applyBtn.href = `form.html?jobId=${job.id}`;
    const fullPageLink = createEl('a', 'button button--secondary', 'Open Standalone Details Page');
    fullPageLink.href = `details.html?id=${job.id}`;
    actions.append(applyBtn, fullPageLink);
    wrap.appendChild(actions);

    this.container.replaceChildren(wrap);
  }

  hydrateStandalonePage(job) {
    if (!this.container) return;
    const salaryStr = formatSalaryRange(job.salaryMin, job.salaryMax);
    const setTxt = (sel, val) => {
      const el = this.container.querySelector(sel);
      if (el) el.textContent = val;
    };

    document.title = `${job.title} | DevHire`;
    setTxt('[data-detail-mode]', job.location);
    setTxt('[data-detail-salary]', salaryStr);
    setTxt('[data-detail-title]', job.title);
    setTxt(
      '[data-detail-company]',
      job.company ? `${job.company.name} (${job.company.Stage})` : job.companyName,
    );
    setTxt('[data-detail-level]', job.level.charAt(0).toUpperCase() + job.level.slice(1));

    const dateEl = this.container.querySelector('[data-detail-date]');
    if (dateEl) {
      dateEl.textContent = formatDate(job.publishedAt);
      dateEl.setAttribute('datetime', job.publishedAt);
    }

    setTxt('[data-detail-summary]', job.summary);
    setTxt('[data-detail-table-salary]', `${salaryStr} (net)`);
    setTxt('[data-detail-contract]', job.employmentType || 'Full-time · B2B');
    setTxt('[data-detail-tags]', Array.isArray(job.tags) ? job.tags.join(', ') : '');
    setTxt('[data-aside-salary]', salaryStr);

    const fillList = (sel, items) => {
      const ul = this.container.querySelector(sel);
      if (!ul || !Array.isArray(items)) return;
      ul.replaceChildren(...items.map((line) => createEl('li', '', line)));
    };
    fillList('[data-detail-resp]', job.responsibilities);
    fillList('[data-detail-req]', job.requirements);

    const applyLink = this.container.querySelector('[data-apply-link]');
    if (applyLink) {
      applyLink.href = `form.html?jobId=${job.id}`;
    }
  }
}
