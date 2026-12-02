import { addCustomTrack, listCustomTracks, removeCustomTrack } from './catalog-storage.js';

const form = document.getElementById('track-form');
const status = document.getElementById('admin-status');
const list = document.getElementById('custom-track-list');
const count = document.getElementById('track-count');
const empty = document.getElementById('empty-library');

function renderTracks(tracks) {
  list.replaceChildren();
  count.textContent = `(${tracks.length})`;
  empty.hidden = tracks.length > 0;

  for (const track of tracks) {
    const row = document.createElement('li');
    row.className = 'custom-track';
    const image = document.createElement('img');
    image.src = track.image;
    image.alt = '';
    const details = document.createElement('div');
    details.className = 'custom-track-details';
    const title = document.createElement('strong');
    title.textContent = track.title;
    const artist = document.createElement('span');
    artist.textContent = `${track.artist} · ${track.album}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-track';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${track.title}`);
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      try {
        await removeCustomTrack(track.id);
        status.textContent = `${track.title} removed from this browser.`;
        status.className = 'admin-status success';
        await refreshTracks();
      } catch (error) {
        remove.disabled = false;
        status.textContent = error.message || 'The track could not be removed.';
        status.className = 'admin-status error';
      }
    });
    details.append(title, artist);
    row.append(image, details, remove);
    list.append(row);
  }
}

async function refreshTracks() {
  const tracks = await listCustomTracks({ createUrls: true });
  renderTracks(tracks);
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = form.querySelector('[type="submit"]');
  const fields = new FormData(form);
  submit.disabled = true;
  status.textContent = 'Saving this track to the browser…';
  status.className = 'admin-status';

  try {
    const track = await addCustomTrack({
      title: fields.get('title'),
      artist: fields.get('artist'),
      album: fields.get('album'),
      audioFile: fields.get('audio'),
      coverFile: fields.get('cover'),
    });
    form.reset();
    status.textContent = `${track.title} was added. Reload the player to see it in search and your library.`;
    status.className = 'admin-status success';
    await refreshTracks();
  } catch (error) {
    status.textContent = error.message || 'The track could not be saved. Check this browser’s storage space.';
    status.className = 'admin-status error';
  } finally {
    submit.disabled = false;
  }
});

refreshTracks().catch(error => {
  status.textContent = error.message || 'Browser storage is unavailable. Open the site from a local web server.';
  status.className = 'admin-status error';
});
