/* Edit this file */
const player = document.querySelector('.player');
const video = player.querySelector('.viewer');
const progress = player.querySelector('.progress');
const progressBar = player.querySelector('.progress__filled');
const toggle = player.querySelector('.toggle');
const skipButtons = player.querySelectorAll('[data-skip]');
const ranges = player.querySelectorAll('.player__slider');

function togglePlay() {
  if (video.paused) {
    video.play().catch((err) => {
      showError(`Unable to play video: ${err.message}`);
    });
  } else {
    video.pause();
  }
}

// Update Play/Pause button icon
function updateButton() {
  toggle.textContent = video.paused ? '►' : '❚ ❚';
}

// Skip forward or backward
function skip() {
  const skipSeconds = parseFloat(this.dataset.skip);
  if (Number.isNaN(skipSeconds)) return;

  const duration = Number.isFinite(video.duration) ? video.duration : Infinity;
  video.currentTime = Math.min(Math.max(0, video.currentTime + skipSeconds), duration);
}

// Update volume or playbackRate from sliders
function handleRangeUpdate() {
  video[this.name] = parseFloat(this.value);
}

// Update progress bar width / flexBasis as video plays
function handleProgress() {
  if (!video.duration) {
    progressBar.style.flexBasis = '0%';
    progressBar.style.width = '0%';
    return;
  }
  const percent = (video.currentTime / video.duration) * 100;
  progressBar.style.flexBasis = `${percent}%`;
  progressBar.style.width = `${percent}%`;
}

// Scrub / seek when clicking or dragging on the progress bar
function scrub(e) {
  if (!video.duration) return;
  const scrubTime = (e.offsetX / progress.offsetWidth) * video.duration;
  video.currentTime = Math.min(Math.max(0, scrubTime), video.duration);
}

// Graceful error handling if video fails to load
function showError(message) {
  let errorEl = player.querySelector('.player__error');
  if (!errorEl) {
    errorEl = document.createElement('div');
    errorEl.className = 'player__error';
    errorEl.setAttribute('role', 'alert');
    errorEl.style.cssText =
      'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.8);color:#fff;padding:16px;text-align:center;font-family:sans-serif;pointer-events:none;';
    player.style.position = player.style.position || 'relative';
    player.appendChild(errorEl);
  }
  errorEl.textContent = message;
}

// Event Listeners
video.addEventListener('click', togglePlay);
video.addEventListener('play', updateButton);
video.addEventListener('pause', updateButton);
video.addEventListener('timeupdate', handleProgress);
video.addEventListener('loadedmetadata', handleProgress);
video.addEventListener('error', () => {
  showError('Error: Failed to load video (download.mp4). Please check the file source.');
});

toggle.addEventListener('click', togglePlay);

skipButtons.forEach((button) => button.addEventListener('click', skip));

ranges.forEach((range) => {
  range.addEventListener('change', handleRangeUpdate);
  range.addEventListener('input', handleRangeUpdate);
});

let mousedown = false;
progress.addEventListener('click', scrub);
progress.addEventListener('mousemove', (e) => mousedown && scrub(e));
progress.addEventListener('mousedown', () => (mousedown = true));
document.addEventListener('mouseup', () => (mousedown = false));

// Initialize default progress bar state
handleProgress();
