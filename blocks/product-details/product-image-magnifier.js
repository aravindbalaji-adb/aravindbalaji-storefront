const hoverMedia = window.matchMedia(
  '(hover: hover) and (pointer: fine)',
);

const LENS_WIDTH = 160;
const LENS_HEIGHT = 140;

export default function createImageMagnifier(image) {
  try {
    if (!image || image.dataset.magnifierInitialized === 'true') return;

    const wrapper = image.parentElement;
    if (!wrapper) return;

    const overlay = document.querySelector(
      '.pdp-overlay[role="dialog"]',
    );

    if (overlay) {
      const previewWrapper = image.closest(
        '.product-image-magnifier-wrapper',
      );

      image.dataset.magnifierInitialized = 'true';

      let zoomLevel = 1;

      image.style.cursor = 'zoom-in';
      image.style.transformOrigin = 'center center';
      image.style.transition = 'transform 0.2s ease';

      if (previewWrapper) {
        previewWrapper.classList.add('is-preview');
      }

      image.addEventListener('click', () => {
        zoomLevel = zoomLevel === 1 ? 1.5 : 1;

        image.style.transition = 'transform 0.2s ease';
        image.style.transform = `scale(${zoomLevel})`;
        image.style.cursor = zoomLevel > 1 ? 'zoom-out' : 'zoom-in';

        previewWrapper.classList.toggle('is-zoomed-in', zoomLevel > 1);

        if (zoomLevel === 1) {
          image.style.transform = 'scale(1)';
        }
      });

      image.addEventListener('mousemove', (event) => {
        if (zoomLevel === 1 || !previewWrapper) return;

        const rect = image.getBoundingClientRect();

        // Use original image dimensions, excluding CSS transform
        const imageWidth = image.offsetWidth;
        const imageHeight = image.offsetHeight;
        

        if (!imageWidth || !imageHeight) return;

        // Calculate image's untransformed position
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const originalLeft = centerX - imageWidth / 2;
        const originalTop = centerY - imageHeight / 2;

        // Mouse position relative to original image
        const mouseX = Math.max(
          0,
          Math.min(1, (event.clientX - originalLeft) / imageWidth),
        );

        const mouseY = Math.max(
          0,
          Math.min(1, (event.clientY - originalTop) / imageHeight),
        );

        // Calculate zoom movement based on image dimensions
        const maxX = (imageWidth * (zoomLevel - 1)) / 2;
        const maxY = (imageHeight * (zoomLevel - 1)) / 2;

        const moveX = maxX * (1 - 2 * mouseX);
        const moveY = maxY * (1 - 2 * mouseY);

        image.style.transition = 'none';

        image.style.transform = `
    translate(${moveX}px, ${moveY}px)
    scale(${zoomLevel})
  `;
      });

      image.addEventListener('mouseleave', () => {
        if (zoomLevel === 1) {
          image.style.transform = 'scale(1)';
        }
      });

      return;
    }

    if (image.closest('[role="dialog"]')) return;

    image.dataset.magnifierInitialized = 'true';

    wrapper.classList.add('product-image-magnifier');

    const lens = document.createElement('div');
    lens.className = 'product-image-magnifier__lens';
    lens.setAttribute('aria-hidden', 'true');

    const preview = document.createElement('div');
    preview.className = 'product-image-magnifier__preview';
    preview.setAttribute('aria-hidden', 'true');

    wrapper.appendChild(lens);
    document.body.appendChild(preview);

    const hideMagnifier = () => {
      lens.classList.remove(
        'product-image-magnifier__lens--visible',
      );

      preview.classList.remove(
        'product-image-magnifier__preview--visible',
      );
    };

    const moveMagnifier = (event) => {
      try {
        if (!hoverMedia.matches || event.pointerType !== 'mouse') {
          hideMagnifier();
          return;
        }

        const rect = image.getBoundingClientRect();
        const wrapperRect = wrapper.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const cursorX = event.clientX - rect.left;
        const cursorY = event.clientY - rect.top;

        const lensWidth = Math.min(LENS_WIDTH, rect.width);
        const lensHeight = Math.min(LENS_HEIGHT, rect.height);

        const lensX = Math.max(
          0,
          Math.min(
            cursorX - lensWidth / 2,
            rect.width - lensWidth,
          ),
        );

        const lensY = Math.max(
          0,
          Math.min(
            cursorY - lensHeight / 2,
            rect.height - lensHeight,
          ),
        );

        const offsetX = rect.left - wrapperRect.left;
        const offsetY = rect.top - wrapperRect.top;

        lens.style.left = `${offsetX + lensX}px`;
        lens.style.top = `${offsetY + lensY}px`;

        const rightColumn = document.querySelector(
          '.product-details__right-column',
        );

        if (!rightColumn) {
          hideMagnifier();
          return;
        }

        const rightRect = rightColumn.getBoundingClientRect();

        if (!rightRect.width) {
          hideMagnifier();
          return;
        }

        const previewWidth = rightRect.width;
        const previewHeight = rect.height;

        preview.style.width = `${previewWidth}px`;
        preview.style.height = `${previewHeight}px`;
        preview.style.left = `${rightRect.left}px`;
        preview.style.top = `${rect.top}px`;

        const zoomWidth = previewWidth * (rect.width / lensWidth);
        const zoomHeight = previewHeight * (rect.height / lensHeight);

        preview.style.backgroundImage =
          `url("${image.currentSrc || image.src}")`;

        preview.style.backgroundSize =
          `${zoomWidth}px ${zoomHeight}px`;

        const xPercent = rect.width > lensWidth
          ? (lensX / (rect.width - lensWidth)) * 100
          : 0;

        const yPercent = rect.height > lensHeight
          ? (lensY / (rect.height - lensHeight)) * 100
          : 0;

        preview.style.backgroundPosition =
          `${xPercent}% ${yPercent}%`;

        lens.classList.add(
          'product-image-magnifier__lens--visible',
        );

        preview.classList.add(
          'product-image-magnifier__preview--visible',
        );
      } catch (error) {
        hideMagnifier();
        console.error('Error moving product image magnifier:', error);
      }
    };

    image.addEventListener('pointermove', moveMagnifier);
    image.addEventListener('pointerleave', hideMagnifier);
    image.addEventListener('pointercancel', hideMagnifier);

    hoverMedia.addEventListener('change', hideMagnifier);

    window.addEventListener('scroll', hideMagnifier, {
      passive: true,
    });

    window.addEventListener('resize', hideMagnifier);
  } catch (error) {
    console.error('Error initializing product image magnifier:', error);
  }
}