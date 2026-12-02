const DATABASE_NAME = 'eloramusic-library';
const DATABASE_VERSION = 1;
const TRACK_STORE = 'custom-tracks';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('This browser does not support local music storage.'));
      return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(TRACK_STORE)) {
        database.createObjectStore(TRACK_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open the music library.'));
  });
}

function withStore(mode, operation) {
  return openDatabase().then(database => new Promise((resolve, reject) => {
    const transaction = database.transaction(TRACK_STORE, mode);
    const store = transaction.objectStore(TRACK_STORE);
    const request = operation(store);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not update the music library.'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => reject(transaction.error || new Error('Could not update the music library.'));
  }));
}

function validateFiles(audioFile, coverFile) {
  const audioName = audioFile?.name || '';
  const coverName = coverFile?.name || '';
  if (!audioFile || !(audioFile.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(audioName))) {
    throw new Error('Choose a supported audio file (MP3, M4A, AAC, WAV, OGG, or FLAC).');
  }
  if (!coverFile || !(coverFile.type.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(coverName))) {
    throw new Error('Choose a JPG, PNG, or WebP cover image.');
  }
  if (audioFile.size > 40 * 1024 * 1024) throw new Error('Keep each audio file under 40 MB.');
  if (coverFile.size > 8 * 1024 * 1024) throw new Error('Keep each cover image under 8 MB.');
}

export async function addCustomTrack({ title, artist, album, audioFile, coverFile }) {
  const cleanTitle = String(title || '').trim().slice(0, 100);
  const cleanArtist = String(artist || '').trim().slice(0, 100);
  const cleanAlbum = String(album || '').trim().slice(0, 100);
  if (!cleanTitle || !cleanArtist) throw new Error('Add a song title and artist name.');
  validateFiles(audioFile, coverFile);

  const track = {
    id: globalThis.crypto?.randomUUID?.() || `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: cleanTitle,
    artist: cleanArtist,
    album: cleanAlbum || 'Singles',
    audioBlob: audioFile,
    coverBlob: coverFile,
    createdAt: new Date().toISOString(),
  };
  await withStore('readwrite', store => store.add(track));
  return { id: track.id, title: track.title, artist: track.artist, album: track.album };
}

export async function listCustomTracks({ createUrls = false } = {}) {
  const records = (await withStore('readonly', store => store.getAll())) || [];
  return records.map(track => ({
    id: track.id,
    title: track.title,
    artist: track.artist,
    album: track.album,
    createdAt: track.createdAt,
    ...(createUrls ? {
      src: URL.createObjectURL(track.audioBlob),
      image: URL.createObjectURL(track.coverBlob),
    } : {}),
  }));
}

export async function removeCustomTrack(id) {
  return withStore('readwrite', store => store.delete(id));
}
