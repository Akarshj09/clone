const playButtons = document.querySelectorAll('.card-play-btn');
const playerPlayBtn = document.querySelector('.play-pause-btn');
const likeButton = document.querySelector('.now-playing-actions .player-icon-btn');
const volumeButton = document.querySelector('.volume-control .player-icon-btn');
const progressBar = document.querySelector('.player-progress .progress-bar-wrap');
const volumeBar = document.querySelector('.volume-bar-wrap');
const navItems = document.querySelectorAll('.nav-item');
const topButtons = document.querySelectorAll('.topbar-btn, .promo-btn');
const controlButtons = document.querySelectorAll('.ctrl-btn');
const musicCards = document.querySelectorAll('.music-card');
const trackName = document.querySelector('.track-name');
const trackArtist = document.querySelector('.track-artist');
const trackImage = document.querySelector('.now-playing-thumb img');
const progressFilled = document.querySelector('.player-progress .progress-filled');
const volumeFilled = document.querySelector('.volume-control .progress-filled');
const elapsedTime = document.querySelector('.time-elapsed');
const totalTime = document.querySelector('.time-total');

let isPlaying = false;
let isMuted = false;
let isLiked = false;
let isShuffled = false;
let isRepeated = false;
let currentProgress = 35;
let progressTimer;

function formatTime(value) {
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function updateProgressUI() {
  if (progressFilled) {
    progressFilled.style.width = `${currentProgress}%`;
  }
  if (elapsedTime) {
    elapsedTime.textContent = formatTime(Math.round((currentProgress / 100) * 234));
  }
  if (totalTime) {
    totalTime.textContent = '3:54';
  }
}

function startProgress() {
  clearInterval(progressTimer);
  progressTimer = setInterval(() => {
    if (!isPlaying) return;
    currentProgress += 1;
    if (currentProgress >= 100) {
      currentProgress = 100;
      setPlayingState(false);
    }
    updateProgressUI();
  }, 900);
}

function setPlayingState(play) {
  isPlaying = play;
  const icon = playerPlayBtn?.querySelector('i');
  if (!icon) return;

  icon.classList.toggle('fa-play', !play);
  icon.classList.toggle('fa-pause', play);
  playerPlayBtn.setAttribute('title', play ? 'Pause' : 'Play');

  if (play) {
    startProgress();
  } else {
    clearInterval(progressTimer);
  }
}

function setLikedState(liked) {
  isLiked = liked;
  const heart = likeButton?.querySelector('i');
  if (!heart) return;

  heart.classList.toggle('far', !liked);
  heart.classList.toggle('fas', liked);
  likeButton?.classList.toggle('active', liked);
}

function toggleMute() {
  isMuted = !isMuted;
  const icon = volumeButton?.querySelector('i');
  if (!icon) return;

  icon.classList.remove('fa-volume-high', 'fa-volume-xmark', 'fa-volume-low');

  if (isMuted) {
    icon.classList.add('fa-volume-xmark');
    if (volumeFilled) volumeFilled.style.width = '0%';
  } else {
    icon.classList.add('fa-volume-high');
    if (volumeFilled) volumeFilled.style.width = '85%';
  }
}

function activateCard(card) {
  musicCards.forEach((item) => {
    item.classList.remove('is-playing');
    const button = item.querySelector('.card-play-btn');
    if (button) {
      button.classList.remove('is-playing');
      const icon = button.querySelector('i');
      if (icon) {
        icon.classList.remove('fa-pause');
        icon.classList.add('fa-play');
      }
    }
  });

  card.classList.add('is-playing');
  const button = card.querySelector('.card-play-btn');
  if (button) {
    button.classList.add('is-playing');
    const icon = button.querySelector('i');
    if (icon) {
      icon.classList.remove('fa-play');
      icon.classList.add('fa-pause');
    }
  }

  const title = card.querySelector('.card-title')?.textContent || 'Selected track';
  const subtitle = card.querySelector('.card-sub')?.textContent || 'Spotify • Preview';

  if (trackName) trackName.textContent = title;
  if (trackArtist) trackArtist.textContent = subtitle;
  if (trackImage) {
    const image = card.querySelector('.card-img-wrap img')?.getAttribute('src');
    if (image) trackImage.setAttribute('src', image);
  }

  setPlayingState(true);
}

playButtons.forEach((button) => {
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const card = button.closest('.music-card');
    if (card) activateCard(card);
  });
});

musicCards.forEach((card) => {
  card.addEventListener('click', () => {
    if (card.querySelector('.card-play-btn')) {
      activateCard(card);
    }
  });
});

playerPlayBtn?.addEventListener('click', () => {
  if (!document.querySelector('.music-card.is-playing')) {
    const firstCard = document.querySelector('.music-card');
    if (firstCard) activateCard(firstCard);
    return;
  }
  setPlayingState(!isPlaying);
});

likeButton?.addEventListener('click', () => {
  setLikedState(!isLiked);
});

volumeButton?.addEventListener('click', toggleMute);

controlButtons.forEach((button) => {
  button.addEventListener('click', () => {
    button.classList.toggle('active');
    if (button.title.includes('shuffle')) {
      isShuffled = button.classList.contains('active');
    }
    if (button.title.includes('repeat')) {
      isRepeated = button.classList.contains('active');
    }
  });
});

[progressBar, volumeBar].forEach((bar) => {
  bar?.addEventListener('click', (event) => {
    const rect = bar.getBoundingClientRect();
    const percent = ((event.clientX - rect.left) / rect.width) * 100;
    const filled = bar.querySelector('.progress-filled');
    if (filled) {
      filled.style.width = `${Math.max(0, Math.min(100, percent))}%`;
      if (bar === progressBar) {
        currentProgress = Math.max(0, Math.min(100, percent));
        updateProgressUI();
      }
    }
  });
});

navItems.forEach((item) => {
  item.addEventListener('click', () => {
    navItems.forEach((nav) => nav.classList.remove('active'));
    item.classList.add('active');
  });
});

topButtons.forEach((button) => {
  button.addEventListener('click', () => {
    button.style.transform = 'scale(0.98)';
    setTimeout(() => {
      button.style.transform = '';
    }, 120);
  });
});

updateProgressUI();
setPlayingState(false);
setLikedState(false);
toggleMute();
