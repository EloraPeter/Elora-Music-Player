import { listCustomTracks } from './catalog-storage.js';

const audio = document.getElementById('audio');
const playPauseBtn = document.getElementById('play-pause');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const shuffleBtn = document.getElementById('shuffle');
const repeatBtn = document.getElementById('repeat');
const volumeSlider = document.getElementById('volume');
const progressBar = document.getElementById('progress-bar');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');
const trackImage = document.getElementById('track-image');
const progressContainer = document.querySelector('.progress');
const cards = document.querySelectorAll('.card');
const albums = document.querySelectorAll('.album');
const singles = document.querySelectorAll('.single');
const searchBar = document.getElementById('search-bar');
const searchResults = document.getElementById('search-results');
const themeToggle = document.getElementById('theme-toggle');
const player = document.getElementById('player');
const playerToggle = document.getElementById('player-toggle');
const playerPlaylist = document.getElementById('player-playlist');
const playerQueue = document.getElementById('player-queue');
const clearQueueBtn = document.getElementById('clear-queue');
const lyricsContent = document.getElementById('lyrics-content');

// Sample playlist
const playlist = [
  { title: 'Bad Vibes feat Seyi-Vibez', artist: 'Ayra-Starr', src: 'assets/music/Ayra-Starr-Bad-Vibes-feat-Seyi-Vibez.mp3', image: 'assets/images/ayra starr-bad vibes.jpeg' },
  { title: 'Awolowo', artist: 'Fido', src: 'assets/music/Fido-Awolowo.mp3', image: 'assets/images/fido-awolowo.jpeg' },
  { title: 'Joy Is Coming', artist: 'Fido', src: 'assets/music/Fido-Joy-Is-Coming.mp3', image: 'assets/images/fido-joy is coming.jpeg' },
  { title: 'Arike', artist: 'Kunmie', src: 'assets/music/Kunmie-Arike.mp3', image: 'assets/images/arike-kunmi.jpeg' },
  { title: 'For My Hand Ft Ed-Sheeran', artist: 'Burna-Boy', src: 'assets/music/Burna-Boy-Ft-Ed-Sheeran-For-My-Hand-New-Song-(TrendyBeatz.com).mp3', image: 'assets/images/Burna-Boy-I-Told-Them-AlbumArtwork1.jpg' },
  { title: 'I Be Common-Person', artist: 'Burna-Boy', src: 'assets/music/Burna-Boy-I-Be-Common-Person-(TrendyBeatz.com).mp3', image: 'assets/images/Burna-Boy-Love-Damini-AlbumArtwork1.jpg' },
  { title: 'On The Low', artist: 'Burna-Boy', src: 'assets/music/Burna-Boy-On-The-Low-[TrendyBeatz.com].mp3', image: 'assets/images/BurnaBoy_African_Giant.jpg' },
  { title: 'Last Last', artist: 'Burna-Boy', src: 'assets/music/Burna-Boy-Last-Last--[TrendyBeatz.com].mp3', image: 'assets/images/Burna-Boy-Love-Damini-AlbumArtwork1.jpg' },
  { title: 'Tested Approved and Trusted', artist: 'Burna-Boy', src: 'assets/music/Burna-Boy-Tested-Approved-and-Trusted-(TrendyBeatz.com).mp3', image: 'assets/images/Burna-Boy-I-Told-Them-AlbumArtwork1.jpg' },
];
let currentTrack = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let playedTracks = [];
let isExpanded = false;
let queue = [];

// Sample lyrics (replace with actual lyrics if available)
const lyrics = {
  'Ayra-Starr-Bad-Vibes-feat-Seyi-Vibez': `
    Sample lyrics for Bad Vibes...\n
    Verse 1: Feeling the rhythm, no bad vibes tonight...\n
    Chorus: We keep it moving, yeah, we shining so bright...\n
    (Add more lines here)
  `,
  'Fido-Awolowo': `
    Sample lyrics for Awolowo...\n
    Verse 1: Walking down the street, got dreams in my sight...\n
    Chorus: Awolowo, we rise, we fight...\n
    (Add more lines here)
  `,
  'Fido-Joy-Is-Coming': `
    Sample lyrics for Joy Is Coming...\n
    Verse 1: Hold on tight, the sun's gonna shine...\n
    Chorus: Joy is coming, it's yours and mine...\n
    (Add more lines here)
  `,
  'Kunmie-Arike': `
    Sample lyrics for Arike...\n
    Verse 1: Love in the air, hearts beating as one...\n
    Chorus: Arike, my star, you're second to none...\n
    (Add more lines here)
  `
};

// Web Audio API setup
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const analyser = audioContext.createAnalyser();
analyser.fftSize = 64;
const source = audioContext.createMediaElementSource(audio);
source.connect(analyser);
analyser.connect(audioContext.destination);
const frequencyData = new Uint8Array(analyser.frequencyBinCount);

// Three.js setup
const canvas = document.getElementById('visualizer-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 200 / 50, 0.1, 1000);
camera.position.z = 10;
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
renderer.setSize(200, 50);
renderer.setPixelRatio(window.devicePixelRatio);

// Central sphere (black hole)
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const sphereMaterial = new THREE.MeshPhongMaterial({
  color: 0x000000,
  emissive: 0x333333, // Slightly brighter glow for visibility
  shininess: 100
});
const centralSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
scene.add(centralSphere);

// Glowing rings
const ringMaterialShader = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float time;
    varying vec2 vUv;
    void main() {
      float dist = distance(vUv, vec2(0.5));
      vec3 color1 = vec3(1.0, 0.2, 0.6); // Pink
      vec3 color2 = vec3(0.2, 0.6, 1.0); // Blue
      vec3 color = mix(color1, color2, dist);
      float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
      gl_FragColor = vec4(color, alpha * 0.8);
    }
  `,
  uniforms: { time: { value: 0 } },
  side: THREE.DoubleSide,
  transparent: true
};
const rings = [];
for (let i = 0; i < 3; i++) {
  const ringGeometry = new THREE.RingGeometry(2 + i * 0.5, 2.2 + i * 0.5, 64);
  const ringMaterial = new THREE.ShaderMaterial(ringMaterialShader);
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);
  rings.push(ring);
}

// 3D Lighting
const pointLight = new THREE.PointLight(0xff2e63, 1.5, 10); // Increased intensity for better visibility
pointLight.position.set(0, 0, 5);
scene.add(pointLight);
const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);

// Outer particles with curved orbits and trails
const outerParticles = [];
const trails = [];
const outerParticleCount = 32;
const baseRadius = 3;
const trailLength = 5;

for (let i = 0; i < outerParticleCount; i++) {
  const angle = (i / outerParticleCount) * Math.PI * 2;
  const geometry = new THREE.SphereGeometry(0.1, 16, 16);
  const material = new THREE.MeshPhongMaterial({ 
    color: new THREE.Color(`hsl(${i * 10}, 70%, 50%)`),
    emissive: 0x555555,
    shininess: 100
  });
  const particle = new THREE.Mesh(geometry, material);
  particle.baseAngle = angle;
  particle.angularSpeed = 0.01 + Math.random() * 0.02;
  particle.semiMajorAxis = baseRadius + Math.random() * 0.8; // a
  particle.eccentricity = 0.5 + Math.random() * 0.6; // Random eccentricity (0.5 to 0.8)
  particle.semiMinorAxis = particle.semiMajorAxis * particle.eccentricity; // b = a * e
  particle.position.set(
    particle.semiMajorAxis * Math.cos(angle),
    particle.semiMinorAxis * Math.sin(angle),
    0
  );
  particle.positions = [];
  scene.add(particle);
  outerParticles.push(particle);

  // Trail for each outer particle
  const trailMaterial = new THREE.LineBasicMaterial({
    color: 0x00f5d4, // Cyan trail
    transparent: true,
    opacity: 0.5
  });
  const trailGeometry = new THREE.BufferGeometry();
  const trailPositions = new Float32Array(trailLength * 3);
  trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  const trail = new THREE.Line(trailGeometry, trailMaterial);
  scene.add(trail);
  trails.push(trail);
}

// Inner particles (smaller, inside the central sphere)
const innerParticles = [];
const innerParticleCount = 10;

for (let i = 0; i < innerParticleCount; i++) {
  const geometry = new THREE.TetrahedronGeometry(0.05); // Smaller, different shape
  const material = new THREE.MeshPhongMaterial({
    color: 0xffffff, // White for a glowing star-like effect
    emissive: 0x00f5d4, // Cyan glow
    shininess: 100
  });
  const particle = new THREE.Mesh(geometry, material);

  // Random position inside the sphere (radius < 1)
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI;
  const r = Math.random() * 0.8; // Radius < 1 (inside sphere)
  particle.position.set(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
  particle.baseAngle = Math.random() * Math.PI * 2;
  particle.angularSpeed = 0.05 + Math.random() * 0.05; // Faster motion
  particle.orbitRadius = r;
  scene.add(particle);
  innerParticles.push(particle);
}

// Animation loop
let time = 0;
function animateVisualizer() {
  requestAnimationFrame(animateVisualizer);
  time += 0.01;

  analyser.getByteFrequencyData(frequencyData);

  // Animate outer particles (curved orbits) and trails
  outerParticles.forEach((particle, i) => {
    const freqIndex = i % frequencyData.length;
    const freqValue = frequencyData[freqIndex] / 255;

    // Update elliptical orbit
    particle.baseAngle += particle.angularSpeed * (1 + freqValue);
    const orbitMajorAxis = particle.semiMajorAxis * (1 + freqValue * 0.5);
    const orbitMinorAxis = particle.semiMinorAxis * (1 + freqValue * 0.5);
    particle.position.x = orbitMajorAxis * Math.cos(particle.baseAngle);
    particle.position.y = orbitMinorAxis * Math.sin(particle.baseAngle);
    particle.position.z = Math.sin(time + i) * 0.5;

    // Update scale based on frequency
    const scale = 1 + freqValue * 1.5;
    particle.scale.set(scale, scale, scale);

    // Update trail
    particle.positions.push(new THREE.Vector3(particle.position.x, particle.position.y, particle.position.z));
    if (particle.positions.length > trailLength) {
      particle.positions.shift();
    }
    const trail = trails[i];
    const positions = trail.geometry.attributes.position.array;
    for (let j = 0; j < trailLength; j++) {
      const pos = particle.positions[j] || particle.position;
      positions[j * 3] = pos.x;
      positions[j * 3 + 1] = pos.y;
      positions[j * 3 + 2] = pos.z;
    }
    trail.geometry.attributes.position.needsUpdate = true;
  });

  // Animate inner particles (inside the sphere)
  innerParticles.forEach((particle, i) => {
    const freqIndex = (i + outerParticleCount) % frequencyData.length; // Offset frequency index
    const freqValue = frequencyData[freqIndex] / 255;

    // Chaotic motion inside the sphere
    particle.baseAngle += particle.angularSpeed * (1 + freqValue * 2);
    const theta = particle.baseAngle;
    const phi = (time + i) % (Math.PI * 2);
    const r = particle.orbitRadius * (1 + freqValue * 0.3);
    particle.position.x = r * Math.sin(phi) * Math.cos(theta);
    particle.position.y = r * Math.sin(phi) * Math.sin(theta);
    particle.position.z = r * Math.cos(phi);

    // Pulse scale
    const scale = 5 + freqValue * 1;
    particle.scale.set(scale, scale, scale);
  });

  // Animate rings
  rings.forEach((ring, i) => {
    const scale = 3 + Math.sin(time + i) * 0.1;
    ring.scale.set(scale, scale, scale);
    ring.rotation.z += 0.01 * (i + 1);
    ring.material.uniforms.time.value = time;
  });

  // Animate lighting
  pointLight.color.setHSL(time % 1, 0.7, 0.5);

  renderer.render(scene, camera);
}
animateVisualizer();

// Load track
function loadTrack(index) {
  const track = playlist[index];
  audio.src = track.src;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  trackImage.src = track.image;
  currentTrack = index;
  lyricsContent.textContent = lyrics[track.title] || 'Lyrics not available.';
  if (isPlaying) {
    audio.play();
    audioContext.resume();
  }
}

// Play or pause
function togglePlayPause() {
  if (isPlaying) {
    audio.pause();
    audioContext.suspend();
    playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
  } else {
    audio.play();
    audioContext.resume();
    playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
  }
  isPlaying = !isPlaying;
  GSAPAnimation(playPauseBtn);
}

// Volume control
volumeSlider.addEventListener('input', () => {
  audio.volume = volumeSlider.value;
});

// Update progress bar
audio.addEventListener('timeupdate', () => {
  const progress = (audio.currentTime / audio.duration) * 100;
  progressBar.style.width = `${progress}%`;
});

// Seek when clicking progress bar
progressContainer.addEventListener('click', (e) => {
  const rect = progressContainer.getBoundingClientRect();
  const pos = (e.clientX - rect.left) / rect.width;
  audio.currentTime = pos * audio.duration;
});

// Shuffle logic
function shuffleTrack() {
  if (playedTracks.length === playlist.length) playedTracks = [];
  let nextTrack;
  do {
    nextTrack = Math.floor(Math.random() * playlist.length);
  } while (playedTracks.includes(nextTrack) || nextTrack === currentTrack);
  playedTracks.push(nextTrack);
  return nextTrack;
}

// Handle track end
audio.addEventListener('ended', () => {
  if (queue.length > 0) {
    const nextTrack = queue.shift();
    currentTrack = playlist.indexOf(nextTrack);
    loadTrack(currentTrack);
    audio.play();
    audioContext.resume();
    updateQueue();
  } else if (isRepeat) {
    audio.currentTime = 0;
    audio.play();
    audioContext.resume();
  } else if (isShuffle) {
    currentTrack = shuffleTrack();
    loadTrack(currentTrack);
    audio.play();
    audioContext.resume();
  } else {
    currentTrack = (currentTrack + 1) % playlist.length;
    loadTrack(currentTrack);
    audio.play();
    audioContext.resume();
  }
});

// Controls
playPauseBtn.addEventListener('click', togglePlayPause);
nextBtn.addEventListener('click', () => {
  if (queue.length > 0) {
    const nextTrack = queue.shift();
    currentTrack = playlist.indexOf(nextTrack);
    loadTrack(currentTrack);
    updateQueue();
  } else {
    currentTrack = isShuffle ? shuffleTrack() : (currentTrack + 1) % playlist.length;
    loadTrack(currentTrack);
  }
  if (isPlaying) {
    audio.play();
    audioContext.resume();
  }
  GSAPAnimation(nextBtn);
});
prevBtn.addEventListener('click', () => {
  currentTrack = isShuffle ? shuffleTrack() : (currentTrack - 1 + playlist.length) % playlist.length;
  loadTrack(currentTrack);
  if (isPlaying) {
    audio.play();
    audioContext.resume();
  }
  GSAPAnimation(prevBtn);
});

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
  playedTracks = [];
  GSAPAnimation(shuffleBtn);
});

repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('active', isRepeat);
  audio.loop = isRepeat;
  GSAPAnimation(repeatBtn);
});

// Playlist interaction
cards.forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.classList.contains('queue-btn')) return;
    const songIndex = parseInt(card.dataset.song);
    loadTrack(songIndex);
    audio.play();
    audioContext.resume();
    isPlaying = true;
    playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    GSAPAnimation(card);
  });
});

albums.forEach(album => {
  album.addEventListener('click', (e) => {
    if (e.target.classList.contains('queue-btn')) return;
    const songIndex = parseInt(album.dataset.song);
    loadTrack(songIndex);
    audio.play();
    audioContext.resume();
    isPlaying = true;
    playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    GSAPAnimation(album);
  });
});

singles.forEach(single => {
  single.addEventListener('click', (e) => {
    if (e.target.classList.contains('queue-btn')) return;
    const songIndex = parseInt(single.dataset.song);
    loadTrack(songIndex);
    audio.play();
    audioContext.resume();
    isPlaying = true;
    playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    GSAPAnimation(single);
  });
});

// Queue functionality
function addToQueue(songIndex) {
  queue.push(playlist[songIndex]);
  updateQueue();
}

function updateQueue() {
  playerQueue.innerHTML = '';
  queue.forEach((song, index) => {
    const li = document.createElement('li');
    li.dataset.song = playlist.indexOf(song);
    const image = document.createElement('img');
    image.src = song.image;
    image.alt = `${song.title} cover`;
    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = song.title;
    const artist = document.createElement('p');
    artist.textContent = song.artist;
    details.append(title, artist);
    const remove = document.createElement('button');
    remove.className = 'remove-btn';
    remove.dataset.index = index;
    remove.textContent = 'Remove';
    li.append(image, details, remove);
    li.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-btn')) return;
      currentTrack = playlist.indexOf(song);
      queue.splice(index, 1);
      loadTrack(currentTrack);
      audio.play();
      audioContext.resume();
      isPlaying = true;
      playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      updateQueue();
      GSAPAnimation(li);
    });
    remove.addEventListener('click', () => {
      queue.splice(index, 1);
      updateQueue();
      GSAPAnimation(li);
    });
    playerQueue.appendChild(li);
  });
}

clearQueueBtn.addEventListener('click', () => {
  queue = [];
  updateQueue();
  GSAPAnimation(clearQueueBtn);
});

document.querySelectorAll('.queue-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const songIndex = parseInt(btn.dataset.song);
    addToQueue(songIndex);
    GSAPAnimation(btn);
  });
});

// Search functionality
searchBar.addEventListener('input', () => {
  const query = searchBar.value.toLowerCase();
  searchResults.innerHTML = '';
  if (query) {
    const results = playlist.filter(song => 
      song.title.toLowerCase().includes(query) || 
      song.artist.toLowerCase().includes(query)
    );
    results.forEach((song, index) => {
      const result = document.createElement('div');
      result.className = 'search-result';
      result.dataset.song = playlist.indexOf(song);
      const image = document.createElement('img');
      image.src = song.image;
      image.alt = `${song.title} cover`;
      const details = document.createElement('div');
      const title = document.createElement('h3');
      title.textContent = song.title;
      const artist = document.createElement('p');
      artist.textContent = song.artist;
      details.append(title, artist);
      const queueButton = document.createElement('button');
      queueButton.className = 'queue-btn';
      queueButton.textContent = 'Add to Queue';
      result.append(image, details, queueButton);
      result.addEventListener('click', (e) => {
        if (e.target.classList.contains('queue-btn')) return;
        loadTrack(playlist.indexOf(song));
        audio.play();
        audioContext.resume();
        isPlaying = true;
        playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        GSAPAnimation(result);
      });
      result.querySelector('.queue-btn').addEventListener('click', () => {
        addToQueue(playlist.indexOf(song));
        GSAPAnimation(result.querySelector('.queue-btn'));
      });
      searchResults.appendChild(result);
    });
  }
});

// Theme toggle
themeToggle.addEventListener('click', () => {
  document.documentElement.dataset.theme = 
    document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  themeToggle.textContent = document.documentElement.dataset.theme === 'light' ? '🌙' : '🌞';
  GSAPAnimation(themeToggle);
});

// Player toggle
playerToggle.addEventListener('click', () => {
  isExpanded = !isExpanded;
  player.classList.toggle('expanded', isExpanded);
  playerToggle.innerHTML = isExpanded ? '<i class="fa-solid fa-chevron-up"></i>' : '<i class="fa-solid fa-chevron-down"></i>';
  gsap.to(player, {
    y: isExpanded ? 0 : 0,
    height: isExpanded ? '100vh' : 'auto',
    duration: 0.5,
    ease: 'power2.inOut'
  });
  if (isExpanded) {
    renderer.setSize(400, 100);
    camera.aspect = 400 / 100;
    camera.updateProjectionMatrix();
  } else {
    renderer.setSize(200, 50);
    camera.aspect = 200 / 50;
    camera.updateProjectionMatrix();
  }
});

// Populate player playlist
function populatePlaylist() {
  playerPlaylist.innerHTML = '';
  playlist.forEach((song, index) => {
    const li = document.createElement('li');
    li.dataset.song = index;
    const image = document.createElement('img');
    image.src = song.image;
    image.alt = `${song.title} cover`;
    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = song.title;
    const artist = document.createElement('p');
    artist.textContent = song.artist;
    details.append(title, artist);
    li.append(image, details);
    li.addEventListener('click', () => {
      loadTrack(index);
      audio.play();
      audioContext.resume();
      isPlaying = true;
      playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
      GSAPAnimation(li);
    });
    playerPlaylist.appendChild(li);
  });
}
populatePlaylist();

function renderFullLibrary() {
  const grid = document.getElementById('library-grid');
  const count = document.getElementById('library-count');
  if (!grid || !count) return;
  grid.replaceChildren();
  count.textContent = `${playlist.length} songs`;
  playlist.forEach((song, index) => {
    const card = document.createElement('article');
    card.className = 'library-track';
    const image = document.createElement('img');
    image.src = song.image;
    image.alt = `${song.title} cover`;
    const details = document.createElement('div');
    details.className = 'library-track-details';
    const title = document.createElement('strong');
    title.textContent = song.title;
    const artist = document.createElement('span');
    artist.textContent = song.artist;
    const actions = document.createElement('div');
    actions.className = 'library-track-actions';
    const play = document.createElement('button');
    play.type = 'button';
    play.textContent = 'Play';
    play.addEventListener('click', () => {
      loadTrack(index);
      audio.play();
      audioContext.resume();
      isPlaying = true;
      playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    });
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = 'Add to queue';
    add.addEventListener('click', () => addToQueue(index));
    details.append(title, artist);
    actions.append(play, add);
    card.append(image, details, actions);
    grid.append(card);
  });
}

listCustomTracks({ createUrls: true }).then(tracks => {
  playlist.push(...tracks);
  populatePlaylist();
  renderFullLibrary();
}).catch(error => console.warn('Personal library could not be loaded:', error));
renderFullLibrary();

// GSAP Animations
function GSAPAnimation(element) {
  gsap.fromTo(element, 
    { scale: 1, opacity: 1 }, 
    { scale: 1.2, opacity: 0.7, duration: 0.3, yoyo: true, repeat: 1 }
  );
}

// Animate cards on hover
cards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    gsap.to(card, { scale: 1.05, duration: 0.3, boxShadow: '0 0 20px var(--shadow-color)' });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { scale: 1, duration: 0.3, boxShadow: 'none' });
  });
});

// Initial load
loadTrack(currentTrack);
