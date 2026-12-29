import { loadCSS } from '../../aem.js';

export const FREE_SHIPPING_THRESHOLD = 50;

const freeShippingMessages = {
  notEligible: `Free shipping on orders over $${FREE_SHIPPING_THRESHOLD}`,
  eligible: 'Your order qualifies for free shipping!',
};

export async function createFreeShippingMessage() {
  try {
    await loadCSS(
      `${window.hlx.codeBasePath}/scripts/components/free-shipping-notification/free-shipping-notification.css`,
    );
  } catch (error) {
    console.error('Failed to load free-shipping CSS:', error);
  }

  const shippingMessage = document.createElement('div');

  shippingMessage.className = 'free-shipping-message is-loading';
  shippingMessage.setAttribute('aria-busy', 'true');

  shippingMessage.innerHTML = `
    <!-- Skeleton Loader -->
    <div class="free-shipping-message__skeleton" aria-hidden="true">
      <div class="free-shipping-message__skeleton-icon"></div>

      <div class="free-shipping-message__skeleton-content">
        <div class="free-shipping-message__skeleton-title"></div>
      </div>
    </div>

    <div class="free-shipping-message__content">
      <span class="free-shipping-message__icon" aria-hidden="true">
        🚚
      </span>

      <span class="free-shipping-message__text">
        ${freeShippingMessages.notEligible}
      </span>
    </div>

    <div class="free-shipping-message__progress-wrapper">
      <span class="free-shipping-message__remaining">
        $${FREE_SHIPPING_THRESHOLD.toFixed(2)} to go
      </span>

      <div
        class="free-shipping-message__progress"
        role="progressbar"
        aria-label="Free shipping progress"
        aria-valuemin="0"
        aria-valuemax="${FREE_SHIPPING_THRESHOLD}"
        aria-valuenow="0"
      >
        <div class="free-shipping-message__progress-fill"></div>
      </div>
    </div>

  `;

  return shippingMessage;
}

export function updateFreeShippingMessage(element, cartData) {
  if (!element) return;

  const subtotal = cartData?.subtotal?.excludingTax?.value;

  if (subtotal == null || !Number.isFinite(Number(subtotal))) return;

  const cartTotal = Math.max(0, Number(subtotal));

  const isEligible = cartTotal > FREE_SHIPPING_THRESHOLD;

  const remaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartTotal,
  );

  const progress = Math.min(
    100,
    Math.max(0, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100),
  );

  const messageText = element.querySelector(
    '.free-shipping-message__text',
  );

  const remainingText = element.querySelector(
    '.free-shipping-message__remaining',
  );

  const progressBar = element.querySelector(
    '.free-shipping-message__progress',
  );

  const progressFill = element.querySelector(
    '.free-shipping-message__progress-fill',
  );

  if (!messageText || !remainingText || !progressBar || !progressFill) {
    return;
  }

  messageText.textContent = isEligible
    ? freeShippingMessages.eligible
    : freeShippingMessages.notEligible;

  remainingText.textContent = isEligible
    ? 'Free shipping unlocked!'
    : `$${remaining.toFixed(2)} to go`;

  progressFill.style.width = `${progress}%`;

  progressBar.setAttribute(
    'aria-valuenow',
    String(Math.min(cartTotal, FREE_SHIPPING_THRESHOLD)),
  );

  element.classList.toggle('is-success', isEligible);
  element.classList.toggle('is-warning', !isEligible);
  let checkIcon = element.querySelector('.free-shipping-message__check');

  if (isEligible) {
    if (!checkIcon) {
      checkIcon = document.createElement('span');
      checkIcon.className = 'free-shipping-message__check';
      checkIcon.setAttribute('aria-hidden', 'true');

      checkIcon.innerHTML = `
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M5 12L10 17L19 7"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    `;

      element.appendChild(checkIcon);
    }
  } else {
    checkIcon?.remove();
  }
  element.classList.remove('is-loading');
  element.setAttribute('aria-busy', 'false');
}
