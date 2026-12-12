import { createEl } from '../utils/format.js';

export class Paginator {
  constructor(root, { onChange } = {}) {
    this.root = root;
    this.onChange = onChange;

    this.root?.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-page]');
      if (btn && !btn.disabled) {
        this.onChange?.(Number(btn.dataset.page));
      }
    });
  }

  render({ page, total, limit }) {
    if (!this.root) return;
    this.root.replaceChildren();

    const pages = Math.ceil(total / limit);
    if (pages <= 1) {
      return;
    }

    const makeBtn = (targetPage, label, disabled = false, isCurrent = false) => {
      const btn = createEl('button', 'pagination__btn', String(label));
      btn.type = 'button';
      btn.dataset.page = String(targetPage);
      btn.disabled = disabled;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'page');
      }
      return btn;
    };

    this.root.appendChild(makeBtn(page - 1, 'Prev', page <= 1, false));
    for (let i = 1; i <= pages; i += 1) {
      this.root.appendChild(makeBtn(i, i, false, i === page));
    }
    this.root.appendChild(makeBtn(page + 1, 'Next', page >= pages, false));
  }
}
