// The Index's pictures are only needed by its islands: the Grid layout and
// the trailing picture. The server writes each one's optimised sources on
// its row (data-src, data-srcset, from next/image's getImageProps), and the
// islands make the <img> when they need it. Without JavaScript, Chrome
// ignores loading="lazy" and would fetch every hidden picture otherwise.

export function placePicture(box: HTMLElement, row: HTMLElement, sizes: string) {
  if (box.querySelector('img') || !row.dataset.src) return
  const img = document.createElement('img')
  img.alt = ''
  img.decoding = 'async'
  img.loading = 'lazy'
  img.sizes = sizes
  if (row.dataset.srcset) img.srcset = row.dataset.srcset
  img.src = row.dataset.src
  img.className = 'absolute inset-0 size-full object-cover'
  box.append(img)
}
