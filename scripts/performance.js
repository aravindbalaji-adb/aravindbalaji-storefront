/**
 * Optimize the first important image inside a container.
 *
 * @param {Element} container
 */
export function prioritizeFirstImage(container) {
  if (!container) return;

  const image = container.querySelector('img');

  if (!image) return;

  image.loading = 'eager';
  image.fetchPriority = 'high';
  image.decoding = 'async';
}
