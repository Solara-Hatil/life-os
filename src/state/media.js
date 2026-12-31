// Photos live in IndexedDB because localStorage is too small for them
function run(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('life-os-media', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('media')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction('media', mode)
      const request = action(tx.objectStore('media'))
      tx.oncomplete = () => { open.result.close(); resolve(request.result) }
      tx.onerror = tx.onabort = () => { open.result.close(); reject(tx.error) }
    }
  })
}
export const getMedia = (id) => run('readonly', (s) => s.get(id))
export const putMedia = (id, value) => run('readwrite', (s) => s.put(value, id))
export const deleteMedia = (id) => run('readwrite', (s) => s.delete(id))

const readURL = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(r.result)
  r.onerror = reject
  r.readAsDataURL(blob)
})

// Shrinks photos to 1200px. GIFs stay as they are so they keep moving.
export async function prepareImage(file) {
  if (file.type === 'image/gif') {
    if (file.size > 5e6) throw new Error('GIF is larger than 5 MB')
    return readURL(file)
  }
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width * scale; canvas.height = bitmap.height * scale
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.82)
}
