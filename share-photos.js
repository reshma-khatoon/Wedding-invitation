(() => {
  'use strict';

  const input = document.getElementById('sharePhotos');
  const gallery = document.getElementById('shareGallery');
  const status = document.getElementById('shareStatus');
  let photoUrls = [];

  input.addEventListener('change', () => {
    photoUrls.forEach((url) => URL.revokeObjectURL(url));
    photoUrls = [];
    gallery.replaceChildren();

    const files = Array.from(input.files);
    const photos = files.filter((file) => file.type.startsWith('image/'));
    photos.forEach((photo) => {
      const url = URL.createObjectURL(photo);
      photoUrls.push(url);
      const item = document.createElement('li');
      const image = document.createElement('img');
      image.src = url;
      image.alt = photo.name;
      image.addEventListener('error', () => {
        item.classList.add('share-photo-error');
        item.textContent = `Unable to preview ${photo.name}`;
      });
      item.appendChild(image);
      gallery.appendChild(item);
    });

    gallery.hidden = photos.length === 0;
    status.textContent = photos.length
      ? `${photos.length} photo${photos.length === 1 ? '' : 's'} selected for preview.` + (photos.length < files.length ? ' Some files were not images.' : '')
      : files.length ? 'No images selected. Please choose image files.' : 'Your selected photos will appear here.';
  });
})();
