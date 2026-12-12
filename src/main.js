import './scss/main.scss';
import { itemService } from './services/ItemService.js';
import { DEFAULTS, parseSortPair, readState, writeState } from './utils/queryState.js';
import { Paginator } from './components/Paginator.js';
import { HashRouter } from './router/HashRouter.js';
import { ListView } from './views/ListView.js';
import { DetailsView } from './views/DetailsView.js';
import { FormView } from './views/FormView.js';

const DEBOUNCE_MS = 300;

function initMobileNavigation() {
  const burger = document.querySelector('[data-burger]');
  const nav = document.querySelector('[data-nav]');
  if (!burger || !nav) return;

  const closeMenu = (returnFocus = false) => {
    nav.classList.remove('nav--open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    if (returnFocus) burger.focus();
  };

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('nav--open');
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('nav--open')) {
      closeMenu(true);
    }
  });
}

// Bonus #11: Optimistic Bookmark/Like Update with Rollback on API Failure
function bindOptimisticLikes(container, statusElement = null) {
  if (!container) return;

  container.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action="like"]');
    if (!button) return;

    const card = button.closest('[data-id]');
    if (!card) return;

    const id = Number(card.dataset.id);
    const previous = Number(
      button.dataset.likes ?? button.textContent.replace(/\D/g, ''),
    );
    const next = previous + 1;

    // 1. Instant optimistic UI update
    button.disabled = true;
    button.dataset.likes = String(next);
    button.textContent = `♥ ${next}`;

    try {
      // 2. Confirm on json-server
      const updated = await itemService.setLikes(id, next);
      const confirmed = Number(updated?.likes ?? next);
      button.dataset.likes = String(confirmed);
      button.textContent = `♥ ${confirmed}`;
      if (statusElement) {
        statusElement.textContent = `Saved bookmark for role #${id} (${confirmed} total).`;
      }
    } catch {
      // 3. Mandatory rollback on network/server failure
      button.dataset.likes = String(previous);
      button.textContent = `♥ ${previous}`;
      if (statusElement) {
        statusElement.textContent = 'Could not save bookmark (API offline) — rolled back.';
      }
    } finally {
      button.disabled = false;
    }
  });
}

async function initHomePage() {
  const featuredRoot = document.querySelector('[data-home-featured]');
  if (!featuredRoot) return;

  bindOptimisticLikes(featuredRoot);
  const homeListView = new ListView(featuredRoot, { useHashLinks: false });

  try {
    const { items } = await itemService.getList({
      sort: 'likes',
      order: 'desc',
      page: 1,
      limit: 3,
    });
    if (items.length) {
      homeListView.render(items);
    }
  } catch {
    // Keep server-rendered semantic HTML cards from Lab 2 if json-server isn't started yet
  }
}

function initCatalogPage() {
  const listRoot = document.querySelector('[data-list-root]');
  const filterForm = document.querySelector('[data-filter-form]');
  const paginatorRoot = document.querySelector('[data-paginator]');
  const statusEl = document.querySelector('[data-list-status]');
  const listSection = document.querySelector('[data-list-section]');
  const inlineDetail = document.querySelector('[data-inline-detail]');

  if (!listRoot || !filterForm) return;

  let state = readState();
  let activeAbortController = null;
  let debounceTimer = null;

  const listView = new ListView(listRoot, {
    useHashLinks: true,
    onRetry: () => loadList(),
  });
  const detailView = new DetailsView(inlineDetail);
  const paginator = new Paginator(paginatorRoot, {
    onChange: (nextPage) => {
      state = { ...state, page: nextPage };
      writeState(state);
      loadList();
      listSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  });

  bindOptimisticLikes(listRoot, statusEl);

  const syncControls = (currentState) => {
    const setVal = (name, val) => {
      const el = filterForm.elements.namedItem(name);
      if (el) el.value = val;
    };
    setVal('q', currentState.q);
    setVal('workMode', currentState.workMode);
    setVal('level', currentState.level);
    setVal('sort', currentState.sort);
  };

  async function loadList() {
    if (activeAbortController) {
      activeAbortController.abort();
    }
    activeAbortController = new AbortController();

    listSection?.classList.remove('is-hidden');
    inlineDetail?.classList.add('is-hidden');

    listView.renderLoading(state.limit);
    if (statusEl) statusEl.textContent = 'Loading roles from API...';

    const { sort, order } = parseSortPair(state.sort);
    try {
      const result = await itemService.getList(
        {
          q: state.q,
          workMode: state.workMode,
          level: state.level,
          sort,
          order,
          page: state.page,
          limit: state.limit,
        },
        { signal: activeAbortController.signal },
      );

      listView.render(result.items);
      paginator.render({
        page: result.page,
        total: result.total,
        limit: result.limit,
      });

      if (statusEl) {
        const cacheTag = result.fromCache ? ' · cached' : '';
        statusEl.textContent = `Found ${result.total} roles (page ${result.page}${cacheTag})`;
      }
    } catch (error) {
      if (error?.isCanceled) return;
      paginator.render({ page: 1, total: 0, limit: state.limit });
      listView.renderError(error.message);
      if (statusEl) statusEl.textContent = 'Failed to load roles.';
    }
  }

  async function loadInlineDetail(id) {
    listSection?.classList.add('is-hidden');
    inlineDetail?.classList.remove('is-hidden');
    detailView.renderLoading();

    try {
      const job = await itemService.getById(id);
      detailView.renderInline(job);
    } catch (error) {
      detailView.renderError(error.message, () => loadInlineDetail(id));
    }
  }

  const searchInput = filterForm.elements.namedItem('q');
  searchInput?.addEventListener('input', (event) => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      state = { ...state, q: event.target.value.trim(), page: 1 };
      if (window.location.hash && window.location.hash !== '#/list') {
        window.location.hash = '#/list';
      }
      writeState(state);
      loadList();
    }, DEBOUNCE_MS);
  });

  ['workMode', 'level', 'sort'].forEach((fieldName) => {
    const selectEl = filterForm.elements.namedItem(fieldName);
    selectEl?.addEventListener('change', (event) => {
      state = { ...state, [fieldName]: event.target.value, page: 1 };
      if (window.location.hash && window.location.hash !== '#/list') {
        window.location.hash = '#/list';
      }
      writeState(state);
      loadList();
    });
  });

  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    window.clearTimeout(debounceTimer);
    state = {
      ...state,
      q: searchInput ? searchInput.value.trim() : '',
      workMode: filterForm.elements.namedItem('workMode')?.value ?? '',
      level: filterForm.elements.namedItem('level')?.value ?? '',
      sort: filterForm.elements.namedItem('sort')?.value ?? DEFAULTS.sort,
      page: 1,
    };
    writeState(state);
    loadList();
  });

  filterForm.addEventListener('reset', () => {
    window.setTimeout(() => {
      state = { ...DEFAULTS };
      syncControls(state);
      writeState(state);
      if (window.location.hash && window.location.hash !== '#/list') {
        window.location.hash = '#/list';
      } else {
        loadList();
      }
    }, 0);
  });

  window.addEventListener('popstate', () => {
    state = readState();
    syncControls(state);
    if (!window.location.hash || window.location.hash === '#/list') {
      loadList();
    }
  });

  syncControls(state);

  const router = new HashRouter(
    [
      {
        path: '/list',
        handler: () => loadList(),
      },
      {
        path: '/item/:id',
        handler: (id) => loadInlineDetail(id),
      },
    ],
    {
      defaultPath: '/list',
      notFound: (unknownPath) => {
        listSection?.classList.add('is-hidden');
        inlineDetail?.classList.remove('is-hidden');
        detailView.renderNotFound(unknownPath);
      },
    },
  );
  router.resolve();
}

async function initStandaloneDetailsPage() {
  const detailsRoot = document.querySelector('[data-details-root]');
  if (!detailsRoot) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id') ?? 1);
  const view = new DetailsView(detailsRoot);

  try {
    const job = await itemService.getById(id);
    view.hydrateStandalonePage(job);
  } catch {
    // Keep semantic Lab 2 static HTML markup visible if json-server is offline
  }
}

function initApplyFormPage() {
  const form = document.querySelector('[data-apply-form]');
  if (!form) return;
  new FormView(form, { service: itemService });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initHomePage();
  initCatalogPage();
  initStandaloneDetailsPage();
  initApplyFormPage();
});
