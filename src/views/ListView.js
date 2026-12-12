import { createEl, formatDate, formatSalaryRange } from '../utils/format.js';

export class ListView {
  constructor(root, { onRetry, useHashLinks = true } = {}) {
    this.root = root;
    this.onRetry = onRetry;
    this.useHashLinks = useHashLinks;
  }

  renderLoading(count = 6) {
    if (!this.root) return;
    this.root.setAttribute('aria-busy', 'true');
    this.root.replaceChildren();

    for (let i = 0; i < count; i += 1) {
      const li = createEl('li', 'catalog__item');
      const skel = createEl('div', 'card card--skeleton');
      li.appendChild(skel);
      this.root.appendChild(li);
    }
  }

  renderError(message) {
    if (!this.root) return;
    this.root.setAttribute('aria-busy', 'false');
    this.root.replaceChildren();

    const li = createEl('li', 'catalog__item catalog__item--full');

    const box = createEl('div', 'state state--error');
    box.setAttribute('role', 'alert');
    box.appendChild(createEl('p', '', message));

    const retryBtn = createEl('button', 'button button--secondary', 'Retry');
    retryBtn.type = 'button';
    retryBtn.dataset.action = 'retry';
    retryBtn.addEventListener('click', () => this.onRetry?.());
    box.appendChild(retryBtn);

    li.appendChild(box);
    this.root.appendChild(li);
  }

  renderEmpty() {
    if (!this.root) return;
    this.root.setAttribute('aria-busy', 'false');
    this.root.replaceChildren();

    const li = createEl('li', 'catalog__item catalog__item--full');
    const box = createEl('div', 'state', 'No matching roles found. Try adjusting your search or filters.');
    li.appendChild(box);
    this.root.appendChild(li);
  }

  render(items) {
    if (!this.root) return;
    this.root.setAttribute('aria-busy', 'false');
    if (!items.length) {
      this.renderEmpty();
      return;
    }

    const fragment = document.createDocumentFragment();
    items.forEach((item) => {
      fragment.appendChild(this.buildCardElement(item));
    });
    this.root.replaceChildren(fragment);
  }

  buildCardElement(item) {
    const li = createEl('li', 'catalog__item');
    const article = createEl('article', 'card is-appearing');
    article.dataset.id = String(item.id);

    const coverBase = item.cover || 'img/cover-frontend';
    const picture = document.createElement('picture');
    const sourceWebp = document.createElement('source');
    sourceWebp.type = 'image/webp';
    sourceWebp.srcset = `${coverBase}-640.webp 640w, ${coverBase}-1280.webp 1280w, ${coverBase}-1920.webp 1920w`;
    sourceWebp.sizes = '(min-width: 1280px) 380px, (min-width: 768px) 45vw, 100vw';

    const img = document.createElement('img');
    img.className = 'card__img';
    img.src = `${coverBase}-640.jpg`;
    img.srcset = `${coverBase}-640.jpg 640w, ${coverBase}-1280.jpg 1280w, ${coverBase}-1920.jpg 1920w`;
    img.sizes = '(min-width: 1280px) 380px, (min-width: 768px) 45vw, 100vw';
    img.width = 640;
    img.height = 360;
    img.alt = '';
    img.loading = 'lazy';

    picture.append(sourceWebp, img);
    article.appendChild(picture);

    const body = createEl('div', 'card__body');
    const top = createEl('div', 'card__top');
    top.append(
      createEl('span', 'card__company', item.companyName || 'Startup'),
      createEl('span', 'badge', item.location || item.workMode),
    );

    const href = this.useHashLinks ? `#/item/${item.id}` : `details.html?id=${item.id}`;
    const titleH3 = createEl('h3', 'card__title');
    const titleLink = createEl('a', 'card__link', item.title);
    titleLink.href = href;
    titleH3.appendChild(titleLink);

    const summary = createEl('p', 'card__summary', item.summary);

    const meta = createEl('p', 'card__meta');
    const tagText = Array.isArray(item.tags) ? item.tags.join(' · ') : String(item.tags ?? '');
    const timeEl = createEl('time', '', formatDate(item.publishedAt));
    timeEl.setAttribute('datetime', item.publishedAt);
    meta.append(createEl('span', '', `${tagText} · `), timeEl);

    const footer = createEl('div', 'card__footer');
    const salary = createEl('span', 'card__salary', formatSalaryRange(item.salaryMin, item.salaryMax));

    const actions = createEl('div', 'card__actions');
    const likeBtn = createEl('button', 'card__like', `♥ ${item.likes}`);
    likeBtn.type = 'button';
    likeBtn.dataset.action = 'like';
    likeBtn.dataset.likes = String(item.likes);
    likeBtn.setAttribute('aria-label', `Bookmark ${item.title}`);

    const viewLink = createEl('a', 'button button--secondary', 'View Role');
    viewLink.href = href;

    actions.append(likeBtn, viewLink);
    footer.append(salary, actions);
    body.append(top, titleH3, summary, meta, footer);
    article.appendChild(body);
    li.appendChild(article);
    return li;
  }
}
