import { events } from '@dropins/tools/event-bus.js';
import { getCookie } from '@dropins/tools/lib.js';
import { tryRenderAemAssetsImage } from '@dropins/tools/lib/aem/assets.js';

import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

import {
  fetchPlaceholders,
  getProductLink,
  rootLink,
  CUSTOMER_ACCOUNT_PATH,
  CUSTOMER_LOGIN_PATH,
} from '../../scripts/commerce.js';

import renderSellerAssistedBuyingBanner from './renderSellerAssistedBuyingBanner.js';

const isDesktop = window.matchMedia('(min-width: 900px)');

const labels = await fetchPlaceholders();

const overlay = document.createElement('div');
overlay.classList.add('overlay');

document.querySelector('header')?.insertAdjacentElement(
  'afterbegin',
  overlay,
);

function createThemeToggle() {
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'nav-theme-toggle';

  const moonIcon = `
    <svg width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5
        8.5 8.5 0 1 0 20.5 14.5Z"/>
    </svg>
  `;

  const sunIcon = `
    <svg width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="1.8"
      stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42
        M17.65 17.65l1.42 1.42M2 12h2M20 12h2
        M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>
    </svg>
  `;

  let currentTheme = localStorage.getItem('storefront-theme') === 'dark'
    ? 'dark'
    : 'light';

  function applyTheme(theme) {
    currentTheme = theme;

    document.documentElement.dataset.theme = theme;

    button.innerHTML = theme === 'dark' ? sunIcon : moonIcon;

    button.setAttribute(
      'aria-label',
      theme === 'dark'
        ? 'Switch to light mode'
        : 'Switch to dark mode',
    );

    button.setAttribute(
      'aria-pressed',
      String(theme === 'dark'),
    );
  }

  applyTheme(currentTheme);

  button.addEventListener('click', () => {
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

    localStorage.setItem('storefront-theme', nextTheme);

    applyTheme(nextTheme);
  });

  return button;
}

function toggleAllNavSections(sections, expanded = false) {
  if (!sections) return;

  sections
    .querySelectorAll(
      '.default-content-wrapper > ul > li',
    )
    .forEach((section) => {
      section.setAttribute('aria-expanded', String(expanded));
    });
}

function closeMobileSubmenus(navSections) {
  if (!navSections) return;

  navSections.querySelectorAll('.nav-drop').forEach((drop) => {
    drop.classList.remove('active');
    drop.setAttribute('aria-expanded', 'false');

    const trigger = drop.querySelector(
      ':scope > .nav-drop-trigger',
    );

    trigger?.setAttribute('aria-expanded', 'false');
  });
}

function openMobileSubmenu(navSections, selectedDrop) {
  if (!navSections || !selectedDrop) return;

  closeMobileSubmenus(navSections);

  selectedDrop.classList.add('active');
  selectedDrop.setAttribute('aria-expanded', 'true');

  const trigger = selectedDrop.querySelector(
    ':scope > .nav-drop-trigger',
  );

  trigger?.setAttribute('aria-expanded', 'true');
}

function toggleMenu(nav, navSections, forceExpanded = null) {
  const currentlyExpanded = nav.getAttribute('aria-expanded') === 'true';

  const shouldExpand = forceExpanded === null
    ? !currentlyExpanded
    : Boolean(forceExpanded);

  nav.setAttribute(
    'aria-expanded',
    String(shouldExpand),
  );

  const button = nav.querySelector('.nav-hamburger button');

  button?.setAttribute(
    'aria-label',
    shouldExpand
      ? (labels.Global?.CloseNavigation ?? 'Close navigation')
      : (labels.Global?.OpenNavigation ?? 'Open navigation'),
  );

  closeMobileSubmenus(navSections);

  if (isDesktop.matches) {
    toggleAllNavSections(navSections, false);
  }

  document.body.style.overflowY = (
    shouldExpand && !isDesktop.matches
  ) ? 'hidden' : '';

  const navWrapper = nav.closest('.nav-wrapper');

  navWrapper?.classList.toggle(
    'active',
    shouldExpand && !isDesktop.matches,
  );

  overlay.classList.toggle(
    'show',
    shouldExpand && !isDesktop.matches,
  );
}

function closeOnEscape(event) {
  if (event.key !== 'Escape') return;

  const nav = document.getElementById('nav');

  if (!nav) return;

  const navSections = nav.querySelector('.nav-sections');

  if (!isDesktop.matches) {
    const activeSubmenu = navSections?.querySelector('.nav-drop.active');

    if (activeSubmenu) {
      const trigger = activeSubmenu.querySelector(
        ':scope > .nav-drop-trigger',
      );

      closeMobileSubmenus(navSections);

      trigger?.focus();

      return;
    }

    if (nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, navSections, false);

      nav.querySelector('.nav-hamburger button')?.focus();
    }

    return;
  }

  const expandedSection = navSections?.querySelector(
    '.nav-drop[aria-expanded="true"]',
  );

  if (expandedSection) {
    toggleAllNavSections(navSections, false);

    overlay.classList.remove('show');

    expandedSection.querySelector('.nav-drop-trigger')?.focus();
  }
}

function closeOnFocusLost(event) {
  if (!isDesktop.matches) return;

  const nav = event.currentTarget;

  if (nav.contains(event.relatedTarget)) return;

  const navSections = nav.querySelector('.nav-sections');

  toggleAllNavSections(navSections, false);

  overlay.classList.remove('show');
}

function openOnKeydown(event) {
  if (!isDesktop.matches) return;

  if (event.key !== 'Enter' && event.key !== ' ') return;

  const focused = document.activeElement;

  if (!focused?.classList.contains('nav-drop')) return;

  event.preventDefault();

  const navSections = focused.closest('.nav-sections');

  const wasExpanded = focused.getAttribute('aria-expanded') === 'true';

  toggleAllNavSections(navSections, false);

  focused.setAttribute(
    'aria-expanded',
    String(!wasExpanded),
  );

  overlay.classList.toggle('show', !wasExpanded);
}

function focusNavSection(event) {
  const section = event.currentTarget;

  section.addEventListener('keydown', openOnKeydown);
}

function createSubmenuHeader() {
  const header = document.createElement('div');

  header.className = 'submenu-header';

  const backButton = document.createElement('button');

  backButton.type = 'button';
  backButton.className = 'back-link';

  backButton.textContent = labels.Global?.AllCategories
    ?? 'All Categories';

  header.appendChild(backButton);

  const divider = document.createElement('hr');

  header.appendChild(divider);

  return header;
}
function setupSubmenu(navSection) {
  const submenu = navSection.querySelector(':scope > ul');

  if (!submenu) return;

  const wrapper = document.createElement('div');

  wrapper.className = 'submenu-wrapper';

  const header = createSubmenuHeader();

  const title = document.createElement('h6');

  title.className = 'submenu-title';

  const trigger = navSection.querySelector(
    ':scope > .nav-drop-trigger',
  );

  title.textContent = trigger?.textContent.trim() ?? '';

  wrapper.appendChild(header);
  wrapper.appendChild(title);
  wrapper.appendChild(submenu);

  navSection.appendChild(wrapper);
}

export default async function decorate(block) {
  const sellerAssistedBuyingBanner = await renderSellerAssistedBuyingBanner();

  if (
    sellerAssistedBuyingBanner
    && !document.querySelector('.seller-assisted-buying-banner')
  ) {
    document.body.insertAdjacentElement(
      'afterbegin',
      sellerAssistedBuyingBanner,
    );
  }

  const navMeta = getMetadata('nav');

  const navPath = navMeta
    ? new URL(navMeta, window.location).pathname
    : '/nav';

  const fragment = await loadFragment(navPath);

  block.textContent = '';

  const nav = document.createElement('nav');

  nav.id = 'nav';

  while (fragment.firstElementChild) {
    nav.append(fragment.firstElementChild);
  }

  const classes = ['brand', 'sections', 'tools'];

  classes.forEach((name, index) => {
    const section = nav.children[index];

    section?.classList.add(`nav-${name}`);
  });

  const navBrand = nav.querySelector('.nav-brand');

  const brandLink = navBrand?.querySelector('.button');

  if (brandLink) {
    brandLink.className = '';

    const container = brandLink.closest('.button-container');

    if (container) container.className = '';
  }

  const navSections = nav.querySelector('.nav-sections');

  if (navSections) {
    navSections
      .querySelectorAll(
        ':scope .default-content-wrapper > ul > li',
      )
      .forEach((navSection) => {
        const submenu = navSection.querySelector(':scope > ul');

        if (submenu) {
          navSection.classList.add('nav-drop');

          const label = navSection.querySelector(':scope > p');

          if (label) {
            const button = document.createElement('button');

            button.type = 'button';
            button.className = 'nav-drop-trigger';

            button.setAttribute('aria-haspopup', 'true');
            button.setAttribute('aria-expanded', 'false');

            button.textContent = label.textContent.trim();

            label.replaceWith(button);
          }

          setupSubmenu(navSection);

          const trigger = navSection.querySelector(
            ':scope > .nav-drop-trigger',
          );

          const backButton = navSection.querySelector(
            ':scope > .submenu-wrapper .back-link',
          );

          trigger?.addEventListener('click', (event) => {
            if (isDesktop.matches) return;

            event.preventDefault();
            event.stopPropagation();

            openMobileSubmenu(navSections, navSection);

            backButton?.focus();
          });

          backButton?.addEventListener('click', (event) => {
            if (isDesktop.matches) return;

            event.preventDefault();
            event.stopPropagation();

            closeMobileSubmenus(navSections);

            trigger?.focus();
          });
        }

        /* Desktop hover */

        navSection.addEventListener('mouseenter', () => {
          if (!isDesktop.matches) return;

          toggleAllNavSections(navSections, false);

          if (!navSection.classList.contains('nav-drop')) {
            overlay.classList.remove('show');
            return;
          }

          navSection.setAttribute('aria-expanded', 'true');

          overlay.classList.add('show');
        });
      });
  }

  const navTools = nav.querySelector('.nav-tools');

  navTools.appendChild(createThemeToggle());

  const wishlist = document.createRange().createContextualFragment(`
    <div class="wishlist-wrapper nav-tools-wrapper">
      <button
        type="button"
        class="nav-wishlist-button"
        aria-label="${labels.Global?.Wishlist ?? 'Wishlist'}">
      </button>

      <div class="wishlist-panel nav-tools-panel"></div>
    </div>
  `);

  navTools.append(wishlist);

  const wishlistButton = navTools.querySelector('.nav-wishlist-button');

  const wishlistMeta = getMetadata('wishlist');

  const wishlistPath = wishlistMeta
    ? new URL(wishlistMeta, window.location).pathname
    : '/wishlist';

  wishlistButton.addEventListener('click', () => {
    window.location.href = rootLink(wishlistPath);
  });

  const excludeMiniCartFromPaths = ['/checkout'];

  const minicart = document.createRange().createContextualFragment(`
    <div class="minicart-wrapper nav-tools-wrapper">
      <button
        type="button"
        class="nav-cart-button"
        aria-label="${labels.Global?.Cart ?? 'Cart'}"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="minicart-panel">
      </button>

      <div
        class="minicart-panel nav-tools-panel"
        id="minicart-panel">
      </div>

      <div
        class="nav-cart-status"
        role="status"
        aria-live="polite">
      </div>
    </div>
  `);

  navTools.append(minicart);

  const minicartPanel = navTools.querySelector('.minicart-panel');

  const cartButton = navTools.querySelector('.nav-cart-button');

  const cartStatus = navTools.querySelector('.nav-cart-status');

  if (excludeMiniCartFromPaths.includes(window.location.pathname)) {
    cartButton.style.display = 'none';
  }

  /* ==========================================
     PANEL LOADING
     ========================================== */

  async function withLoadingState(panel, button, loader) {
    if (
      panel.dataset.loaded === 'true'
      || panel.dataset.loading === 'true'
    ) return;

    button.setAttribute('aria-busy', 'true');

    panel.dataset.loading = 'true';

    try {
      await loader();

      panel.dataset.loaded = 'true';
    } finally {
      panel.dataset.loading = 'false';

      button.removeAttribute('aria-busy');

      if (panel.dataset.pendingToggle === 'true') {
        const { pendingState } = panel.dataset;

        panel.removeAttribute('data-pending-toggle');
        panel.removeAttribute('data-pending-state');

        let show;

        if (pendingState === 'true') {
          show = true;
        } else if (pendingState === 'false') {
          show = false;
        } else {
          show = !panel.classList.contains('nav-tools-panel--show');
        }

        panel.classList.toggle('nav-tools-panel--show', show);
      }
    }
  }

  function togglePanel(panel, state) {
    if (panel.dataset.loading === 'true') {
      panel.dataset.pendingToggle = 'true';

      panel.dataset.pendingState = state !== undefined
        ? String(state)
        : '';

      return;
    }

    const show = state ?? !panel.classList.contains(
      'nav-tools-panel--show',
    );

    panel.classList.toggle('nav-tools-panel--show', show);
  }

  async function loadMiniCartFragment() {
    await withLoadingState(minicartPanel, cartButton, async () => {
      const miniCartMeta = getMetadata('mini-cart');

      const miniCartPath = miniCartMeta
        ? new URL(miniCartMeta, window.location).pathname
        : '/mini-cart';

      const miniCartFragment = await loadFragment(miniCartPath);

      minicartPanel.append(miniCartFragment.firstElementChild);
    });
  }

  async function toggleMiniCart(state) {
    if (state) {
      await loadMiniCartFragment();

      const { publishShoppingCartViewEvent } = await import(
        '@dropins/storefront-cart/api.js'
      );

      publishShoppingCartViewEvent();
    }

    togglePanel(minicartPanel, state);

    cartButton.setAttribute(
      'aria-expanded',
      minicartPanel.classList.contains('nav-tools-panel--show')
        ? 'true'
        : 'false',
    );
  }

  cartButton.addEventListener('click', () => {
    toggleMiniCart(
      !minicartPanel.classList.contains('nav-tools-panel--show'),
    );
  });

  let previousCartQuantity;

  events.on('cart/data', (data) => {
    const totalQuantity = data?.totalQuantity ?? 0;

    if (totalQuantity) {
      cartButton.setAttribute('data-count', totalQuantity);
    } else {
      cartButton.removeAttribute('data-count');
    }

    cartButton.setAttribute(
      'aria-label',
      totalQuantity === 1
        ? (
          labels.Global?.CartWithItem?.replace(
            '{count}',
            totalQuantity,
          ) ?? `Cart with ${totalQuantity} item`
        )
        : (
          labels.Global?.CartWithItems?.replace(
            '{count}',
            totalQuantity,
          ) ?? `Cart with ${totalQuantity} items`
        ),
    );

    if (
      previousCartQuantity !== undefined
      && previousCartQuantity !== totalQuantity
    ) {
      if (totalQuantity) {
        cartStatus.textContent = totalQuantity === 1
          ? (
            labels.Global?.CartUpdatedWithItem?.replace(
              '{count}',
              totalQuantity,
            ) ?? `Cart updated, ${totalQuantity} item in cart`
          )
          : (
            labels.Global?.CartUpdatedWithItems?.replace(
              '{count}',
              totalQuantity,
            ) ?? `Cart updated, ${totalQuantity} items in cart`
          );
      } else {
        cartStatus.textContent = labels.Global?.CartUpdatedEmpty
          ?? 'Cart updated, cart is empty';
      }
    }

    previousCartQuantity = totalQuantity;
  }, { eager: true });

  const searchFragment = document.createRange().createContextualFragment(`
    <div class="search-wrapper nav-tools-wrapper">
      <button
        type="button"
        class="nav-search-button"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="search-panel">
        ${labels.Global?.Search ?? 'Search'}
      </button>

      <div
        class="nav-search-input nav-search-panel nav-tools-panel"
        id="search-panel">

        <form id="search-bar-form"></form>

        <div
          class="search-bar-result"
          style="display: none;">
        </div>
      </div>
    </div>
  `);

  navTools.append(searchFragment);

  const searchPanel = navTools.querySelector('.nav-search-panel');
  const searchButton = navTools.querySelector('.nav-search-button');
  const searchForm = searchPanel.querySelector('#search-bar-form');
  const searchResult = searchPanel.querySelector('.search-bar-result');

  async function toggleSearch(state) {
    const pageSize = 4;

    if (state) {
      await withLoadingState(searchPanel, searchButton, async () => {
        await import('../../scripts/initializers/search.js');

        const [
          { search },
          { render },
          { SearchResults },
          { provider: UI, Input, Button },
        ] = await Promise.all([
          import('@dropins/storefront-product-discovery/api.js'),
          import('@dropins/storefront-product-discovery/render.js'),
          import('@dropins/storefront-product-discovery/containers/SearchResults.js'),
          import('@dropins/tools/components.js'),
          import('@dropins/tools/lib.js'),
        ]);

        render.render(SearchResults, {
          skeletonCount: pageSize,
          scope: 'popover',

          routeProduct: ({ urlKey, sku }) => getProductLink(
            urlKey,
            sku,
          ),

          onSearchResult: (results) => {
            searchResult.style.display = results.length > 0
              ? 'block'
              : 'none';
          },

          slots: {
            ProductImage: (ctx) => {
              const { product, defaultImageProps } = ctx;

              const anchorWrapper = document.createElement('a');

              anchorWrapper.href = getProductLink(
                product.urlKey,
                product.sku,
              );

              tryRenderAemAssetsImage(ctx, {
                alias: product.sku,
                imageProps: defaultImageProps,
                wrapper: anchorWrapper,
                params: {
                  width: defaultImageProps.width,
                  height: defaultImageProps.height,
                },
              });
            },

            Footer: async (ctx) => {
              const viewAllResultsWrapper = document.createElement('div');

              const viewAllResultsButton = await UI.render(Button, {
                children: labels.Global?.SearchViewAll,
                variant: 'secondary',
                href: rootLink('/search'),
              })(viewAllResultsWrapper);

              ctx.appendChild(viewAllResultsWrapper);

              ctx.onChange((next) => {
                viewAllResultsButton?.setProps((prev) => ({
                  ...prev,
                  href: `${rootLink('/search')}?q=${encodeURIComponent(
                    next.variables?.phrase || '',
                  )}`,
                }));
              });
            },
          },
        })(searchResult);

        searchForm.addEventListener('submit', (event) => {
          event.preventDefault();

          const query = event.target.search.value;

          if (query.length) {
            window.location.href = `${rootLink('/search')}?q=${encodeURIComponent(
              query,
            )}`;
          }
        });

        UI.render(Input, {
          name: 'search',
          placeholder: labels.Global?.Search,

          onValue: (phrase) => {
            if (!phrase) {
              search(null, { scope: 'popover' });
              return;
            }

            if (phrase.length < 3) return;

            search({
              phrase,
              pageSize,
              filter: [
                {
                  attribute: 'visibility',
                  in: ['Search', 'Catalog, Search'],
                },
              ],
            }, { scope: 'popover' });
          },
        })(searchForm);
      });
    }

    togglePanel(searchPanel, state);

    searchButton.setAttribute(
      'aria-expanded',
      searchPanel.classList.contains('nav-tools-panel--show')
        ? 'true'
        : 'false',
    );

    if (state) {
      searchForm.querySelector('input')?.focus();
    }
  }

  searchButton.addEventListener('click', () => {
    toggleSearch(
      !searchPanel.classList.contains('nav-tools-panel--show'),
    );

    if (isDesktop.matches) {
      toggleAllNavSections(navSections, false);
      overlay.classList.remove('show');
    }
  });

  const authFrag = document.createRange().createContextualFragment(`
    <div class="dropdown-wrapper nav-tools-wrapper">
      <button
        type="button"
        class="nav-dropdown-button"
        aria-haspopup="dialog"
        aria-expanded="false"
        aria-controls="login-modal">
      </button>

      <div class="nav-auth-menu-panel nav-tools-panel">
        <div id="auth-dropin-container"></div>

        <ul
          class="authenticated-user-menu"
          style="display: none;">

          <li>
            <a href="${rootLink(CUSTOMER_ACCOUNT_PATH)}">
              My Account
            </a>
          </li>

          <li>
            <button type="button">Logout</button>
          </li>
        </ul>
      </div>
    </div>
  `);

  navTools.append(authFrag);

  const authPanel = navTools.querySelector('.nav-auth-menu-panel');
  const authButton = navTools.querySelector('.nav-dropdown-button');
  const authDropinContainer = navTools.querySelector('#auth-dropin-container');
  const authMenuList = navTools.querySelector('.authenticated-user-menu');
  const authLogoutButton = navTools.querySelector(
    '.authenticated-user-menu > li > button',
  );

  events.on('authenticated', (isAuthenticated) => {
    if (isAuthenticated) {
      authMenuList.style.display = 'block';
      authDropinContainer.style.display = 'none';

      authButton.textContent = `Hi, ${getCookie(
        'auth_dropin_firstname',
      )}`;
    } else {
      authMenuList.style.display = 'none';
      authDropinContainer.style.display = 'block';

      authButton.innerHTML = `
        <svg
          width="25"
          height="25"
          viewBox="0 0 24 24"
          aria-label="My Account">

          <g
            fill="none"
            stroke="currentColor"
            stroke-width="1.5">

            <circle cx="12" cy="6" r="4"></circle>

            <path d="M20 17.5c0 2.485 0 4.5-8 4.5s-8-2.015-8-4.5S7.582 13 12 13s8 2.015 8 4.5Z"></path>
          </g>
        </svg>
      `;
    }
  }, { eager: true });

  authPanel.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  async function loadAuthPanel() {
    await withLoadingState(authPanel, authButton, async () => {
      if (!events.lastPayload('authenticated')) {
        const { initSignIn } = await import('./renderAuth.js');

        await initSignIn(authDropinContainer);
      }
    });
  }

  let authPanelRequestId = 0;

  async function toggleAuthPanel(state) {
    authPanelRequestId += 1;

    const requestId = authPanelRequestId;

    if (state) {
      await loadAuthPanel();
    }

    if (requestId !== authPanelRequestId) return;

    togglePanel(authPanel, state);

    authButton.setAttribute(
      'aria-expanded',
      authPanel.classList.contains('nav-tools-panel--show')
        ? 'true'
        : 'false',
    );

    if (state) authPanel.focus();
  }

  authButton.addEventListener('click', () => {
    toggleAuthPanel(
      !authPanel.classList.contains('nav-tools-panel--show'),
    );
  });

  authLogoutButton.addEventListener('click', async () => {
    const { revokeCustomerToken } = await import(
      '@dropins/storefront-auth/api.js'
    );

    await revokeCustomerToken();

    const logoutRedirects = {
      '/checkout': rootLink('/cart'),
      '/customer': rootLink(CUSTOMER_LOGIN_PATH),
      '/order-details': rootLink('/'),
    };

    const redirected = Object.entries(logoutRedirects).some(
      ([pathname, destination]) => {
        if (window.location.pathname.includes(pathname)) {
          window.location.href = destination;
          return true;
        }

        return false;
      },
    );

    if (!redirected) {
      window.location.reload();
    }
  });

  if (navSections) {
    const accountLi = Array.from(
      navSections.querySelectorAll(
        '.default-content-wrapper > ul > li',
      ),
    ).find((li) => li.textContent.includes('Account'));

    if (accountLi) {
      const subItems = accountLi.querySelectorAll(
        '.submenu-wrapper ul > li',
      );

      const authLink = subItems[subItems.length - 1];

      if (authLink) {
        authLink.classList.add('authCombineNavElement');

        const label = authLink.textContent.trim();

        authLink.replaceChildren();

        const button = document.createElement('button');

        button.type = 'button';
        button.textContent = label;

        authLink.appendChild(button);

        button.addEventListener('click', async (event) => {
          event.preventDefault();
          event.stopPropagation();

          if (events.lastPayload('authenticated')) {
            window.location.href = rootLink(CUSTOMER_ACCOUNT_PATH);
            return;
          }

          const { openAuthModal } = await import('./renderAuth.js');

          openAuthModal(accountLi);

          if (!isDesktop.matches) {
            toggleMenu(nav, navSections, false);
          }
        });
      }
    }
  }

  document.addEventListener('click', (event) => {
    const miniCartElement = document.querySelector(
      '[data-block-name="commerce-mini-cart"]',
    );

    const undoEnabled = miniCartElement
      && (
        miniCartElement.textContent?.includes('undo-remove-item')
        || miniCartElement.innerHTML?.includes('undo-remove-item')
      );

    const shouldCloseMiniCart = undoEnabled
      ? (
        !minicartPanel.contains(event.target)
        && !cartButton.contains(event.target)
        && !event.target.closest('header')
      )
      : (
        !minicartPanel.contains(event.target)
        && !cartButton.contains(event.target)
      );

    if (shouldCloseMiniCart) {
      toggleMiniCart(false);
    }

    if (
      !searchPanel.contains(event.target)
      && !searchButton.contains(event.target)
    ) {
      toggleSearch(false);
    }

    if (
      !authPanel.contains(event.target)
      && !authButton.contains(event.target)
    ) {
      toggleAuthPanel(false);
    }
  });

  const navWrapper = document.createElement('div');

  navWrapper.className = 'nav-wrapper';

  navWrapper.append(nav);

  block.append(navWrapper);

  navWrapper.addEventListener('mouseout', (event) => {
    if (
      isDesktop.matches
      && !nav.contains(event.relatedTarget)
    ) {
      toggleAllNavSections(navSections, false);

      overlay.classList.remove('show');
    }
  });

  const hamburger = document.createElement('div');

  hamburger.classList.add('nav-hamburger');

  hamburger.innerHTML = `
    <button
      type="button"
      aria-controls="nav"
      aria-label="${labels.Global?.OpenNavigation ?? 'Open navigation'}">

      <span class="nav-hamburger-icon"></span>
    </button>
  `;

  hamburger.addEventListener('click', () => {
    toggleMenu(nav, navSections);
  });

  nav.prepend(hamburger);

  nav.setAttribute('aria-expanded', 'false');

  /* ==========================================
     RESPONSIVE STATE
     ========================================== */

  function resetNavigation() {
    closeMobileSubmenus(navSections);

    toggleAllNavSections(navSections, false);

    nav.setAttribute('aria-expanded', 'false');

    navWrapper.classList.remove('active');

    overlay.classList.remove('show');

    document.body.style.overflowY = '';
  }

  window.addEventListener('resize', () => {
    if (isDesktop.matches) {
      resetNavigation();
    }
  });

  isDesktop.addEventListener('change', resetNavigation);

  window.addEventListener('keydown', closeOnEscape);

  nav.addEventListener('focusout', closeOnFocusLost);

  if (navSections) {
    navSections.querySelectorAll('.nav-drop').forEach((drop) => {
      drop.setAttribute('tabindex', '0');

      drop.addEventListener('focus', focusNavSection);
    });
  }
}
