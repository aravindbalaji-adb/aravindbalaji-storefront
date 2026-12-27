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
      try {
        lens.classList.remove(
          'product-image-magnifier__lens--visible',
        );

        preview.classList.remove(
          'product-image-magnifier__preview--visible',
        );
      } catch (error) {
        console.error('Error hiding product image magnifier:', error);
      }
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

        lens.style.setProperty('width', `${lensWidth}px`, 'important');
        lens.style.setProperty('height', `${lensHeight}px`, 'important');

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

        const previewLeft = rightRect.left;
        const previewTop = rect.top;

        preview.style.width = `${previewWidth}px`;
        preview.style.height = `${previewHeight}px`;
        preview.style.left = `${previewLeft}px`;
        preview.style.top = `${previewTop}px`;

        const zoomWidth = previewWidth * (rect.width / lensWidth);
        const zoomHeight = previewHeight * (rect.height / lensHeight);

        preview.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
        preview.style.backgroundSize = `${zoomWidth}px ${zoomHeight}px`;

        const xPercent = rect.width > lensWidth
          ? (lensX / (rect.width - lensWidth)) * 100
          : 0;

        const yPercent = rect.height > lensHeight
          ? (lensY / (rect.height - lensHeight)) * 100
          : 0;

        preview.style.backgroundPosition = `${xPercent}% ${yPercent}%`;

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