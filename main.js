const player = {
    NEXT: 1,
    PREV: -1,
    PREV_THROTTLE: 2,
    _playlistElement: document.querySelector(".playlist"),
    _togglePlayElement: document.querySelector(".btn.btn-toggle-play"),
    _playingTitleElement: document.querySelector(".playing-title"),
    _cdThumbElement: document.querySelector(".cd-thumb"),
    _audioElement: document.querySelector(".audio"),
    _playIconElement: document.querySelector(".play-icon"),
    _prevElement: document.querySelector(".btn.btn-prev"),
    _nextElement: document.querySelector(".btn.btn-next"),
    _loopElement: document.querySelector(".btn.btn-repeat"),
    _randomElement: document.querySelector(".btn.btn-random"),
    _progressElement: document.querySelector(".progress"),
    _cdThumbAnimate: null,
    _timeStartElement: document.querySelector(".time-start"),
    _timeEndElement: document.querySelector(".time-end"),
    _songs: [
        {
            path: "./songs/tuyet_yeu_thuong.mp3",
            name: "Tuyết yêu thương",
            singer: "Mochi",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJh_Cp8wVCgKpaJG8Wl9Fw3-NuPiDfsntGYOznGWZOaQn4pHQatWYDEWcbNgejeefXSnY&usqp=CAU"
        },
        {
            path: "./songs/mat_ket_noi.mp3",
            name: "Mất kết nối",
            singer: "Dương Domic",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7peBKPc3YDwIjTnjdFYdxLsbjUwYKh1vl-w&s"
        },
        {
            path: "./songs/tran_bo_nho.mp3",
            name: "Tràn Bộ Nhớ",
            singer: "Dương Domic",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRnr0rU9m9yHJJd4cgyQ_hr0jzT8pzjoPlgQ&s"
        },
        {
            path: "./songs/van_nho.mp3",
            name: "Vẫn Nhớ",
            singer: "Mochi",
            image: "https://nguoinoitieng.tv/images/nnt/108/2/bk5y.jpg"
        },
        {
            path: "./songs/dia_dang.mp3",
            name: "Địa đàng",
            singer: "Hoàng Oang x ACV",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLzz1B6ZZRTpVp8oNw9S44ZyThyTNv-Pf6vQ&s"
        },
        {
            path: "./songs/e_la_khong_the.mp3",
            name: "Em là không thể",
            singer: "Anh quân",
            image: "https://photo-zmp3.zadn.vn/avatars/8/8/e/4/88e49d2ed88dbcf551e527d402d07f47.jpg"
        },
        {
            path: "./songs/le_duong.mp3",
            name: "Lễ đường",
            singer: "Kai Đinh x meMix",
            image: "https://photo-resize-zmp3.zadn.vn/w600_r1x1_jpeg/cover/1/a/8/c/1a8cc3c4c70a21702711fc24b8eab691.jpg"
        },
    ],
    _currentIndex: 0,
    _isPlaying: false,
    _isLoop: localStorage.getItem("loop") === "true",
    _isRandom: localStorage.getItem("random") === "true",
    start() {
        this._render();
        this._handlePlayback();

        // DOM events
        this._togglePlayElement.onclick = this._togglePlay.bind(this);

        this._audioElement.onplay = () => {
            this._playIconElement.classList.remove("fa-play");
            this._playIconElement.classList.add("fa-pause");
            this._isPlaying = true;

            if (!this._cdThumbAnimate) {
                this._cdThumbAnimate = this._cdThumbElement.animate([{ transform: "rotate(360deg)" }], {
                    duration: 10000,
                    iterations: Infinity
                });
            }

            this._cdThumbAnimate.play();
        };

        this._audioElement.onpause = () => {
            this._playIconElement.classList.remove("fa-pause");
            this._playIconElement.classList.add("fa-play");
            this._isPlaying = false;

            if (this._cdThumbAnimate) {
                this._cdThumbAnimate.pause();
            }
        };

        // this._prevElement.onclick = () => {
        //     this._handlePrevOrNext(-1);
        // };

        // this._nextElement.onclick = () => {
        //     this._handlePrevOrNext(this.NEXT);
        // };

        // thay thế code cho đoạn code trên
        this._prevElement.onclick = this._handleControl.bind(this, this.PREV);
        this._nextElement.onclick = this._handleControl.bind(this, this.NEXT);

        this._loopElement.onclick = () => {
            this._isLoop = !this._isLoop;
            this._setLoopState();
            localStorage.setItem("loop", this._isLoop);
        };

        this._randomElement.onclick = () => {
            this._isRandom = !this._isRandom;
            this._setRandomState();
            localStorage.setItem("random", this._isRandom);

            this._handleForNewIndex();
        };

        this._audioElement.ontimeupdate = () => {
            if (this._progressElement.seeking) return;
            const currentTime = this._audioElement.currentTime;
            const duration = this._audioElement.duration;

            const progress = currentTime / duration * 100;
            this._progressElement.value = progress || 0;

            this._timeStartElement.textContent = this._formatTime(currentTime);
        };

        this._progressElement.onmousedown = () => {
            this._progressElement.seeking = true;
        };

        this._progressElement.onmouseup = () => {
            const nextStep = +this._progressElement.value;

            this._audioElement.currentTime = (this._audioElement.duration / 100) * nextStep;

            this._progressElement.seeking = false;
        };

        this._audioElement.onended = () => {
            this._handleControl(this.NEXT);
        };
    },
    _formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    },
    _handleControl(step) {
        this._isPlaying = true;
        const shouldReset = this._audioElement.currentTime > this.PREV_THROTTLE;

        if (step === this.PREV && shouldReset) {
            this._audioElement.currentTime = 0;
            return;
        }

        if (this._isRandom) {
            this._currentIndex = this._getRandomIndex();
        } else {
            this._currentIndex += step;
        }
        this._handleForNewIndex();
    },
    _getRandomIndex() {
        if (this._songs.length === 1) {
            return this._currentIndex;
        }

        let randIndex = null;

        do {
            randIndex = Math.floor(Math.random() * this._songs.length);
        } while (randIndex === this._currentIndex);

        return randIndex;
    },
    _handleForNewIndex() {
        this._currentIndex = (this._currentIndex + this._songs.length) % this._songs.length;
        this._handlePlayback();
        this._render();
    },
    _setLoopState() {
        this._audioElement.loop = this._isLoop;
        this._loopElement.classList.toggle("active", this._isLoop);
    },
    _setRandomState() {
        this._randomElement.classList.toggle("active", this._isRandom);
    },
    _handlePlayback() {
        const currentSong = this._getCurrentSong();
        this._playingTitleElement.textContent = `${currentSong.name} - ${currentSong.singer}`;
        this._cdThumbElement.style.backgroundImage = `url(${currentSong.image})`;
        this._audioElement.src = currentSong.path;

        this._setLoopState();
        this._setRandomState();

        this._audioElement.oncanplay = () => {
            if (this._isPlaying) {
                this._audioElement.play();
            }

            this._timeEndElement.textContent = this._formatTime(this._audioElement.duration || 0);
        };
    },
    _getCurrentSong() {
        return this._songs[this._currentIndex];
    },
    _togglePlay() {
        if (this._audioElement.paused) {
            this._audioElement.play();
        } else {
            this._audioElement.pause();
        }
    },
    _handleClickSong() {
        const songElements = this._playlistElement.querySelectorAll('.song');

        songElements.forEach(songElement => {
            songElement.onclick = () => {
                const indexSong = Number(songElement.dataset.index);
                if (indexSong !== this._currentIndex) {
                    this._currentIndex = indexSong;
                    this._isPlaying = true;
                    this._handleForNewIndex();
                }
            };
        });
    },
    _render() {
        const html = this._songs.map((song, index) => {
            const isActive = index === this._currentIndex;

            return `
                    <div class="song ${isActive ? "active" : ""}" data-index="${index}">
                        <div class="thumb"
                            style="background-image: url('${song.image}')">
                        </div>
                        <div class="body">
                            <h3 class="title">${song.name}</h3>
                            <p class="author">${song.singer}</p>
                        </div>
                        <div class="option">
                            <i class="fas fa-ellipsis-h"></i>
                        </div>
                    </div>
                `;
        }).join("");

        this._playlistElement.innerHTML = html;

        this._handleClickSong();
    },
};

player.start();