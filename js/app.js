const musics = [
  {
    id: 1,
    title: "Midnight Echoes",
    artist: "Luna Sky",
    src: "./public/audios/1.mp3",
    cover: "./public/images/1.jpg",
  },
  {
    id: 2,
    title: "Waves of Tomorrow",
    artist: "Silver Horizon",
    src: "./public/audios/2.mp3",
    cover: "./public/images/2.jpg",
  },
  {
    id: 3,
    title: "Burning Ashes",
    artist: "Scarlet Valley",
    src: "./public/audios/3.mp3",
    cover: "./public/images/3.jpg",
  },
  {
    id: 4,
    title: "Burning Ashes (Afterglow)",
    artist: "Scarlet Valley",
    src: "./public/audios/4.mp3",
    cover: "./public/images/4.jpg",
  },
  {
    id: 5,
    title: "Whispers of the Wind",
    artist: "Aurelia Night",
    src: "./public/audios/5.mp3",
    cover: "./public/images/5.png",
  },
  {
    id: 6,
    title: "Chasing the Sunset",
    artist: "Golden Reverie",
    src: "./public/audios/6.mp3",
    cover: "./public/images/6.jpg",
  },
];

const playlist = [];
let currentMusicIndex = 0;

function showMusics() {
  const musicsContainer = document.querySelector(".musics-container:not(.playlist)");
  if (!musicsContainer) return;

  musicsContainer.innerHTML = "";

  musics.forEach(function (musicObj) {
    musicsContainer.insertAdjacentHTML(
      "beforeend",
      `
      <article class="music-card">
        <header>
          <img src="${musicObj.cover}" alt="Albumcover: ${musicObj.title}" />
          <div class="play-music">
            <button type="button" class="play-music-btn play-btn" data-src="${musicObj.src}" data-id="${musicObj.id}" aria-label="„${musicObj.title}“ abspielen">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
            </button>
          </div>
        </header>
        <main>
          <p>${musicObj.title}</p>
          <small>${musicObj.artist}</small>
        </main>
        <footer>
          <button type="button" class="bookmark ${musicObj.isInPlaylist ? "bookmarked" : ""}" onclick="addToPlaylist(${musicObj.id})" aria-label="${musicObj.isInPlaylist ? "Bereits in der Playlist" : "Zur Playlist hinzufügen"}" aria-pressed="${Boolean(musicObj.isInPlaylist)}">
            <i class="${musicObj.isInPlaylist ? "fa-solid" : "fa-regular"} fa-bookmark" aria-hidden="true"></i>
          </button>
        </footer>
      </article>
      `
    );
  });

  bindPlayerEvents();
}

function bindPlayerEvents() {
  const music = document.querySelector("audio");
  const playIcon = document.querySelector(".play-icon");
  const playButton = document.querySelector(".play-button");
  const volumeCard = document.querySelector(".volume-card");
  const volume = document.querySelector(".volume");
  const processBar = document.querySelector(".process-bar");
  const currentTime = document.querySelector(".current-time");

  document.querySelectorAll(".play-btn").forEach(function (playBtn) {
    playBtn.onclick = function () {
      const musicId = Number(playBtn.dataset.id);
      const musicIndex = musics.findIndex(function (item) {
        return item.id === musicId;
      });
      if (musicIndex !== -1) playTrack(musicIndex);
    };
  });

  playButton.onclick = function () {
    if (!music.src || music.paused) {
      if (!music.src) playTrack(currentMusicIndex);
      else music.play();
    } else {
      music.pause();
    }
  };

  document.querySelector(".forward").onclick = function () {
    playTrack((currentMusicIndex + 1) % musics.length);
  };

  document.querySelector(".back-forward").onclick = function () {
    playTrack((currentMusicIndex - 1 + musics.length) % musics.length);
  };

  volumeCard.onclick = function (event) {
    const rect = volumeCard.getBoundingClientRect();
    const level = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    music.volume = level;
    volume.style.width = `${level * 100}%`;
  };

  processBar.onclick = function (event) {
    if (!Number.isFinite(music.duration) || music.duration <= 0) return;
    const rect = processBar.getBoundingClientRect();
    const position = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    music.currentTime = position * music.duration;
  };

  music.ontimeupdate = function () {
    if (Number.isFinite(music.duration) && music.duration > 0) {
      currentTime.style.width = `${(music.currentTime / music.duration) * 100}%`;
    }
  };

  music.onended = function () {
    playTrack((currentMusicIndex + 1) % musics.length);
  };

  music.onplay = function () {
    playIcon.classList.remove("fa-play");
    playIcon.classList.add("fa-pause");
    document.querySelectorAll(".play-btn i").forEach(function (icon) {
      icon.classList.remove("fa-pause");
      icon.classList.add("fa-play");
    });
    const activeButton = document.querySelector(`.play-btn[data-id="${musics[currentMusicIndex].id}"] i`);
    if (activeButton) {
      activeButton.classList.remove("fa-play");
      activeButton.classList.add("fa-pause");
    }
  };

  music.onpause = function () {
    playIcon.classList.remove("fa-pause");
    playIcon.classList.add("fa-play");
    document.querySelectorAll(".play-btn i").forEach(function (icon) {
      icon.classList.remove("fa-pause");
      icon.classList.add("fa-play");
    });
  };
}

function playTrack(index) {
  const music = document.querySelector("audio");
  const selectedMusic = musics[index];
  if (!selectedMusic) return;

  currentMusicIndex = index;
  music.src = selectedMusic.src;
  document.querySelector(".music-name").textContent = selectedMusic.title;
  document.querySelector(".artist").textContent = selectedMusic.artist;
  document.querySelector(".current-time").style.width = "0%";
  music.play().catch(function () {
    // Die Wiedergabe kann vom Browser blockiert werden, bis der Nutzer interagiert.
  });
}

function addToPlaylist(musicId) {
  const isInPlaylist = playlist.some(function (music) {
    return music.id === musicId;
  });

  if (!isInPlaylist) {
    const mainMusic = musics.find(function (musicObj) {
      return musicObj.id === musicId;
    });

    if (mainMusic) {
      playlist.push(mainMusic);
      mainMusic.isInPlaylist = true;
      showPlaylist();
      showMusics();
    }
  }
}

function showPlaylist() {
  const playlistContainer = document.querySelector(".playlist");
  if (!playlistContainer) return;

  playlistContainer.innerHTML = "";

  if (playlist.length === 0) {
    playlistContainer.textContent = "Noch keine Musik hinzugefügt.";
    return;
  }

  playlist.forEach(function (music) {
    playlistContainer.insertAdjacentHTML(
      "beforeend",
      `
      <article class="music-card">
        <header>
          <img src="${music.cover}" alt="Albumcover: ${music.title}" />
          <div class="play-music">
            <button type="button" class="play-music-btn play-btn" data-src="${music.src}" data-id="${music.id}" aria-label="„${music.title}“ abspielen">
              <i class="fa-solid fa-play" aria-hidden="true"></i>
            </button>
          </div>
        </header>
        <main>
          <p>${music.title}</p>
          <small>${music.artist}</small>
        </main>
        <footer>
          <button type="button" class="bookmark bookmarked" onclick="removeFromPlaylist(${music.id})" aria-label="Aus der Playlist entfernen">
            <i class="fa-solid fa-bookmark" aria-hidden="true"></i>
          </button>
        </footer>
      </article>
      `
    );
  });

  bindPlayerEvents();
}

function removeFromPlaylist(musicId) {
  const index = playlist.findIndex(function (music) {
    return music.id === musicId;
  });
  if (index !== -1) {
    playlist.splice(index, 1);
    const music = musics.find(function (item) {
      return item.id === musicId;
    });
    if (music) music.isInPlaylist = false;
    showPlaylist();
    showMusics();
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const music = document.querySelector("audio");
  const likeButton = document.querySelector(".like");
  if (likeButton) {
    likeButton.addEventListener("click", function () {
      const liked = likeButton.classList.toggle("is-liked");
      likeButton.setAttribute("aria-pressed", String(liked));
    });
  }

  const volumeButton = document.querySelector(".volume-handler > button");
  const volumeBar = document.querySelector(".volume");
  if (volumeButton && music && volumeBar) {
    volumeButton.addEventListener("click", function () {
      music.muted = !music.muted;
      volumeBar.style.opacity = music.muted ? "0.35" : "1";
      const icon = volumeButton.querySelector("i");
      icon.classList.toggle("fa-volume-high", !music.muted);
      icon.classList.toggle("fa-volume-xmark", music.muted);
      volumeButton.setAttribute("aria-label", music.muted ? "Ton einschalten" : "Stummschalten");
    });
  }

  const fullscreenButton = document.querySelector(".controls > button:last-child");
  if (fullscreenButton) {
    fullscreenButton.addEventListener("click", function () {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });
  }
});
