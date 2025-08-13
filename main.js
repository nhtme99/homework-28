const player = {  // Khởi tạo 1 object "player" để gom toàn bộ trạng thái + hành vi
    NEXT: 1, // Hằng số: bước tiến tới bài kế tiếp
    PREV: -1, // Hằng số: bước lùi về bài trước
    PREV_THROTTLE: 2,   // Nếu đang phát > 2s và bấm PREV => chỉ tua về 0s (reset), không đổi bài
    // ====== Cache các phần tử DOM để dùng nhiều lần ======
    _playlistElement: document.querySelector(".playlist"), // vùng danh sách bài
    _togglePlayElement: document.querySelector(".btn.btn-toggle-play"), // nút Play/Pause
    _playingTitleElement: document.querySelector(".playing-title"), // tiêu đề bài đang phát
    _cdThumbElement: document.querySelector(".cd-thumb"),  // ảnh thumb CD
    _audioElement: document.querySelector(".audio"), // thẻ <audio>
    _playIconElement: document.querySelector(".play-icon"), // icon trong nút play/pause
    _prevElement: document.querySelector(".btn.btn-prev"), // nút lùi
    _nextElement: document.querySelector(".btn.btn-next"),  // nút tới
    _loopElement: document.querySelector(".btn.btn-repeat"), // nút lặp lại
    _randomElement: document.querySelector(".btn.btn-random"), // nút phát ngẫu nhiên
    _progressElement: document.querySelector(".progress"), // thanh range tua
    _cdThumbAnimate: null,   // handle animation xoay CD (Web Animations API)
    _timeStartElement: document.querySelector(".time-start"), // thời gian đã phát
    _timeEndElement: document.querySelector(".time-end"),  // tổng thời lượng
        // ====== Dữ liệu bài hát ======
    _songs: [  // mảng bài hát (path, tên, ca sĩ, ảnh)
        {
            path: "./songs/tuyet_yeu_thuong.mp3",  // đường dẫn tới file mp3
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
        // ====== Trạng thái phát ======
    _currentIndex: 0, // chỉ mục bài hiện tại trong _songs
    _isPlaying: false,  // có đang phát không
    _isLoop: localStorage.getItem("loop") === "true", // đọc trạng thái lặp từ localStorage (lưu dạng chuỗi "true"/"false")
    _isRandom: localStorage.getItem("random") === "true", // đọc trạng thái ngẫu nhiên
   
    // ====== Điểm vào khởi chạy ======
    start() {    // hàm khởi tạo: render + gắn sự kiện
        this._render();  // vẽ playlist lần đầu
        this._handlePlayback();  // thiết lập bài hiện tại, gắn oncanplay...

        // DOM events
        this._togglePlayElement.onclick = this._togglePlay.bind(this);
        // bind(this): đảm bảo từ khóa this bên trong _togglePlay trỏ về object player


        this._audioElement.onplay = () => { // khi audio bắt đầu phát
            this._playIconElement.classList.remove("fa-play");
            this._playIconElement.classList.add("fa-pause"); // đổi icon sang pause
            this._isPlaying = true;

            if (!this._cdThumbAnimate) {  // khởi tạo animation xoay 1 lần
                this._cdThumbAnimate = this._cdThumbElement.animate([{ transform: "rotate(360deg)" }], {  // keyframes
                    duration: 10000, 
                    iterations: Infinity // 10s quay 1 vòng, lặp vô hạn
                }); 
            }

            this._cdThumbAnimate.play(); // bắt đầu/tiếp tục xoay
        };

        this._audioElement.onpause = () => {  // khi audio tạm dừng
            this._playIconElement.classList.remove("fa-pause");
            this._playIconElement.classList.add("fa-play"); // đổi icon sang play
            this._isPlaying = false;

            if (this._cdThumbAnimate) {
                this._cdThumbAnimate.pause(); // dừng xoay
            }
        };

        // this._prevElement.onclick = () => {
        //     this._handlePrevOrNext(-1);
        // };

        // this._nextElement.onclick = () => {
        //     this._handlePrevOrNext(this.NEXT);
        // };

        // thay thế code cho đoạn code trên -  Thay bằng 1 handler chung, truyền sẵn tham số step:
        this._prevElement.onclick = this._handleControl.bind(this, this.PREV);
        this._nextElement.onclick = this._handleControl.bind(this, this.NEXT);

        this._loopElement.onclick = () => { // toggle lặp lại (tắt bật bật tắt)
            this._isLoop = !this._isLoop;
            this._setLoopState();  // áp dụng vào DOM/audio
            localStorage.setItem("loop", this._isLoop);  // lưu lại
        };

        this._randomElement.onclick = () => { // toggle phát ngẫu nhiên
            this._isRandom = !this._isRandom;
            this._setRandomState(); // áp dụng vào DOM
            localStorage.setItem("random", this._isRandom); // lưu lại

            this._handleForNewIndex(); // re-render để cập nhật class active
        };

        this._audioElement.ontimeupdate = () => {   // cập nhật tiến độ khi thời gian phát thay đổi
            if (this._progressElement.seeking) return;   // nếu người dùng đang kéo thanh tua thì bỏ qua
            const currentTime = this._audioElement.currentTime;
            const duration = this._audioElement.duration;

            const progress = currentTime / duration * 100;   // % tiến độ 
            this._progressElement.value = progress || 0;    // tránh NaN khi duration chưa sẵn

            this._timeStartElement.textContent = this._formatTime(currentTime); // mm:ss đã phát ấy thời gian hiện tại của bài hát (currentTime), định dạng thành dạng phút:giây (mm:ss), rồi hiển thị nó vào chỗ _timeStartElement
        };

                // Đặt cờ "seeking" thủ công để biết user đang kéo slider
        this._progressElement.onmousedown = () => {
            this._progressElement.seeking = true;
        };

        this._progressElement.onmouseup = () => { // thả chuột: tua tới vị trí mới
            const nextStep = +this._progressElement.value; // ép chuỗi thành số (dấu +)

            this._audioElement.currentTime = (this._audioElement.duration / 100) * nextStep;

            this._progressElement.seeking = false; // bỏ cờ
        };

        this._audioElement.onended = () => {  // hết bài: tự động sang bài kế tiếp
            this._handleControl(this.NEXT);
        };
    },
     // ====== Tiện ích: format giây -> "mm:ss" ======
    _formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    },
        // ====== Xử lý nút prev/next (điều hướng bài) ======

    _handleControl(step) { // step = 1 (NEXT) hoặc -1 (PREV)
        this._isPlaying = true;   // khi điều hướng thì mặc định sẽ phát
        const shouldReset = this._audioElement.currentTime > this.PREV_THROTTLE;

        if (step === this.PREV && shouldReset) { // nếu bấm PREV khi đã qua >2s
            this._audioElement.currentTime = 0; // chỉ tua về đầu, không đổi bài
            return;
        }

        if (this._isRandom) {  // nếu random: chọn index ngẫu nhiên (khác hiện tại)
            this._currentIndex = this._getRandomIndex();
        } else {
            this._currentIndex += step;   // tuần tự: +1 hoặc -1 
        }
        this._handleForNewIndex();  // chuẩn hóa index + phát + render
    },
    _getRandomIndex() {   // chọn 1 index ngẫu nhiên khác hiện tại
        if (this._songs.length === 1) {
            return this._currentIndex; // chỉ 1 bài thì ở nguyên
        }

        let randIndex = null;

        do {
            randIndex = Math.floor(Math.random() * this._songs.length);
        } while (randIndex === this._currentIndex);  // tránh trùng bài đang phát

        return randIndex;
    },
    _handleForNewIndex() {  // khi _currentIndex thay đổi
        this._currentIndex = (this._currentIndex + this._songs.length) % this._songs.length;
        this._handlePlayback();  // set src, tiêu đề, ảnh, oncanplay...
        this._render();   // vẽ lại danh sách (class active)
    },
    _setLoopState() {  // áp dụng trạng thái lặp
        this._audioElement.loop = this._isLoop; // thuộc tính loop của <audio>
        this._loopElement.classList.toggle("active", this._isLoop); // thêm/bỏ class theo boolean Nếu this._isLoop là true thì thêm class active vào phần tử _loopElement, còn nếu false thì gỡ class đó đi.


    },
    _setRandomState() {  // áp dụng trạng thái random
        this._randomElement.classList.toggle("active", this._isRandom);
    },
     // ====== Chuẩn bị phát bài hiện tại ======
    _handlePlayback() {
        const currentSong = this._getCurrentSong(); // lấy object bài hiện tại
        this._playingTitleElement.textContent = `${currentSong.name} - ${currentSong.singer}`;  // cập nhật tiêu đề
        this._cdThumbElement.style.backgroundImage = `url(${currentSong.image})`;    // cập nhật ảnh
        this._audioElement.src = currentSong.path;   // gán src cho audio - Gán đường dẫn (link) file nhạc vào thuộc tính src của thẻ <audio> để nó biết phải phát bài nào.

        this._setLoopState();  // đồng bộ nút lặp
        this._setRandomState();  // đồng bộ nút random

        this._audioElement.oncanplay = () => {    // khi trình duyệt đã có thể phát (đã load metadata đủ)
            if (this._isPlaying) {  // nếu trạng thái yêu cầu phát, thì play()
                this._audioElement.play();
            }

            this._timeEndElement.textContent = this._formatTime(this._audioElement.duration || 0);   // hiển thị tổng thời lượng (mm:ss); đề phòng NaN dùng || 0
        };
    },
    _getCurrentSong() { // tiện ích: trả về bài theo _currentIndex
        return this._songs[this._currentIndex];
    },
    _togglePlay() { // chuyển trạng thái play/pause
        if (this._audioElement.paused) {
            this._audioElement.play();
        } else {
            this._audioElement.pause();
        }
    },
    _handleClickSong() {    // ====== Click vào 1 bài trong playlist ======
        const songElements = this._playlistElement.querySelectorAll('.song'); // tất cả item bài

        songElements.forEach(songElement => {
            songElement.onclick = () => {
                const indexSong = Number(songElement.dataset.index);  // lấy index từ data-index
                if (indexSong !== this._currentIndex) {   // nếu khác bài hiện tại
                    this._currentIndex = indexSong;  // cập nhật chỉ mục
                    this._isPlaying = true;  // đảm bảo sẽ phát
                    this._handleForNewIndex(); // cập nhật phát + render
                }
            };
        });
    }, 
        // ====== Vẽ danh sách bài hát ======

    _render() {
        const html = this._songs.map((song, index) => { 
            const isActive = index === this._currentIndex;   // bài đang phát -> thêm class active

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
        }).join("");   // nối thành chuỗi HTML

        this._playlistElement.innerHTML = html; // đổ vào DOM

        this._handleClickSong();   // gắn sự kiện click cho từng bài vừa render
    },
};

player.start(); // chạy app: render + gắn sự kiện + sẵn sàng phát

// nhận xét chung quy - hầu như ở js này mình chưa hiểu gì cả ...