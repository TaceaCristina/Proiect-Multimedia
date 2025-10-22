const videoCanvas = document.getElementById('videoCanvas');
const contextGrafic = videoCanvas.getContext('2d');

const previewCanvas = document.getElementById('previewCanvas');
const previewcontextGrafic = previewCanvas.getContext('2d');

const addVideo = document.getElementById('addVideo');
const videoList = document.getElementById('videoList');

const effectSelector = document.getElementById('effectSelector');

const videoElement = document.createElement('video');
const previewVideo = document.createElement('video'); 

let playlist = [
    { src: '2_1094_TACEA_MIHAELA_CRISTINA/astronauti.mp4', subtitle: '2_1094_TACEA_MIHAELA_CRISTINA/subtitrariAstronauti.json' },
    { src: '2_1094_TACEA_MIHAELA_CRISTINA/galaxieRosie.mp4', subtitle: '2_1094_TACEA_MIHAELA_CRISTINA/subtitrariGalaxieRosie.json' },
    { src: '2_1094_TACEA_MIHAELA_CRISTINA/marte.mp4', subtitle: '2_1094_TACEA_MIHAELA_CRISTINA/subtitrariMarte.json' },
    { src: '2_1094_TACEA_MIHAELA_CRISTINA/soarele.mp4', subtitle: '2_1094_TACEA_MIHAELA_CRISTINA/subtitrariSoarele.json' }
];
let currentVideoIndex = 0;
let isPlaying = false;
let subtitles = [];
let currentSubtitleIndex = -1;

function loadVideo(index) {
    const video = playlist[index];
    if (!video) return;

    videoElement.src = video.src;
    videoElement.load();
    currentVideoIndex = index;
    updatePlaylistUI();

    if (video.subtitle) {
        loadSubtitles(video.subtitle);
    } else {
        subtitles = []; 
    }

    isPlaying = false;
}

function updatePlaylistUI() {
    videoList.innerHTML = ''; 

    playlist.forEach((video, index) => {
        const li = document.createElement('li');
        li.textContent = video.src.split('/').pop();

        li.addEventListener('click', () => {
            // dezctiveaza selectia
            const previouslySelected = document.querySelector('.selected');
            if (previouslySelected) {
                previouslySelected.classList.remove('selected');
            }

            li.classList.add('selected');
            selectedVideo = video.src; // actualiz video-ul selectat

            loadVideo(index); 
            saveSettings(); 
        });

        const moveUpBtn = document.createElement('button');
        moveUpBtn.textContent = '↑';
        moveUpBtn.addEventListener('click', () => moveVideoUp(index));

        const moveDownBtn = document.createElement('button');
        moveDownBtn.textContent = '↓';
        moveDownBtn.addEventListener('click', () => moveVideoDown(index));

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', () => deleteVideo(index));

        li.appendChild(moveUpBtn);
        li.appendChild(moveDownBtn);
        li.appendChild(deleteBtn);
        
        videoList.appendChild(li);
    });
}

function loadSubtitles(subtitlePath) {
    fetch(subtitlePath)
        .then(response => response.json()) //procesare raspuns daca reuseste
        .then(data => {
            subtitles = data;
        }) //manipulare subtitrari
        .catch(eroare => console.error("Eroare la încărcarea subtitrărilor:", eroare));
}

function renderSubtitles() {
    if (!subtitles.length) return;

    const currentTime = videoElement.currentTime;
    const subtitle = subtitles.find(
        (s) => currentTime >= s.start && currentTime <= s.end
    ); //cauta subtitrarea coresp video ului

    if (subtitle) {
        contextGrafic.font = "20px Arial";
        contextGrafic.textAlign = "center";
        const x = videoCanvas.width / 2;
        const y = videoCanvas.height - 120;

        //fundal semitransparent
        contextGrafic.fillStyle = "rgba(0, 0, 0, 0.7)";
        const lineHeight = 20;
        const totalHeight = lineHeight;
        contextGrafic.fillRect(
            x - videoCanvas.width / 2 - 10,
            y - totalHeight + 4,
            videoCanvas.width + 20,
            totalHeight + 10
        );

        //desenează fiecare rand de text
        contextGrafic.fillStyle = "white";
        contextGrafic.fillText(subtitle.text, x, y - totalHeight + lineHeight);
    }
}

function drawControls() {
    const canvasWidth = videoCanvas.width;
    const canvasHeight = videoCanvas.height;

    const buttonSize = 50;
    const margin = 20;

    // Culori
    contextGrafic.fillStyle = "rgba(0, 0, 0, 0.5)";
    contextGrafic.strokeStyle = "white";
    contextGrafic.textAlign = "center";
    contextGrafic.textBaseline = "middle";

    // Play/Pause 
    const playPauseX = canvasWidth / 2;
    const playPauseY = canvasHeight - margin - buttonSize / 2;
    contextGrafic.beginPath();
    contextGrafic.arc(playPauseX, playPauseY, buttonSize / 2, 0, 2 * Math.PI);
    contextGrafic.fill();
    contextGrafic.stroke();
    contextGrafic.fillStyle = "white";
    contextGrafic.font = "20px Arial";
    contextGrafic.fillText(isPlaying ? "❚❚" : "▶", playPauseX, playPauseY);

    // Prev
    const prevX = playPauseX - buttonSize * 1.5;
    contextGrafic.fillStyle = "rgba(0, 0, 0, 0.5)";
    contextGrafic.beginPath();
    contextGrafic.arc(prevX, playPauseY, buttonSize / 2, 0, 2 * Math.PI);
    contextGrafic.fill();
    contextGrafic.stroke();
    contextGrafic.fillStyle = "white";
    contextGrafic.fillText("⏮", prevX, playPauseY);

    // Next 
    const nextX = playPauseX + buttonSize * 1.5;
    contextGrafic.fillStyle = "rgba(0, 0, 0, 0.5)";
    contextGrafic.beginPath();
    contextGrafic.arc(nextX, playPauseY, buttonSize / 2, 0, 2 * Math.PI);
    contextGrafic.fill();
    contextGrafic.stroke();
    contextGrafic.fillStyle = "white";
    contextGrafic.fillText("⏭", nextX, playPauseY);

    // Bara de progres
    const progressBarWidth = canvasWidth - 5.4 * margin; // Dimensiunea barei
    const progressBarX = ((canvasWidth - progressBarWidth) / 2); // Centram bara
    const progressBarY = canvasHeight - margin - buttonSize - 10; // Pozitia pe Y
    const progressBarHeight = 10;

    // Fundalul barei de progres
    contextGrafic.fillStyle = "rgba(255, 255, 255, 0.3)";
    contextGrafic.fillRect(progressBarX, progressBarY, progressBarWidth, progressBarHeight);

    // Bara curenta de progres
    const progress = (videoElement.currentTime / videoElement.duration) * progressBarWidth;
    contextGrafic.fillStyle = "red";
    contextGrafic.fillRect(progressBarX, progressBarY, progress, progressBarHeight);


    // Bara de volum
    const volumeBarX = canvasWidth - margin - 20;
    const volumeBarY = margin;
    const volumeBarHeight = canvasHeight - 8 * margin;
    contextGrafic.fillStyle = "rgba(255, 255, 255, 0.3)";
    contextGrafic.fillRect(volumeBarX, volumeBarY, 10, volumeBarHeight);

    contextGrafic.fillStyle = "red";
    contextGrafic.fillRect(volumeBarX, volumeBarY + volumeBarHeight * (1 - videoElement.volume), 10, volumeBarHeight * videoElement.volume);
}

function togglePlayPause() {
    if (isPlaying) {
        videoElement.pause();
    } else {
        videoElement.play();
    }
    isPlaying = !isPlaying;
}

function nextVideo() {
    currentVideoIndex = (currentVideoIndex + 1) % playlist.length;
    loadVideo(currentVideoIndex);

    updatePreviewVideoSource();
}

function prevVideo() {
    currentVideoIndex = (currentVideoIndex - 1 + playlist.length) % playlist.length;
    loadVideo(currentVideoIndex);

    updatePreviewVideoSource();
}

function PrevizualizareVideoclip(event) {
    const rectangle = videoCanvas.getBoundingClientRect(); 
    
    previewCanvas.width = 160; 
    previewCanvas.height = 90; // 16:9
    
    previewCanvas.style.left = `${event.clientX - previewCanvas.width / 2}px`; // pozitionare canvas
    previewCanvas.style.top = `${rectangle.top - previewCanvas.height - 10}px`; // pozitionare canvas deasupra mouse-ului
    previewCanvas.style.display = 'block'; // afiseaza canvas-ul de previzualizare
    
    previewcontextGrafic.clearRect(0, 0, previewCanvas.width, previewCanvas.height); // Curata canvas-ul
    previewcontextGrafic.drawImage(videoElement, 0, 0, previewCanvas.width, previewCanvas.height); // Deseneaza previzualizarea
}

function handleCanvasClick(event) {
    const rect = videoCanvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const canvasWidth = videoCanvas.width;
    const canvasHeight = videoCanvas.height;
    const buttonSize = 50;
    const margin = 20;

    // Coordonatele Play/Pause
    const playPauseX = canvasWidth / 2;
    const playPauseY = canvasHeight - margin - buttonSize / 2;
    if (Math.sqrt((x - playPauseX) ** 2 + (y - playPauseY) ** 2) < buttonSize / 2) {
        togglePlayPause();
        saveSettings(); 
        return;
    }

    // Coordonatele Prev
    const prevX = playPauseX - buttonSize * 1.5;
    if (Math.sqrt((x - prevX) ** 2 + (y - playPauseY) ** 2) < buttonSize / 2) {
        prevVideo();
        saveSettings(); 
        return;
    }

    // Coordonatele Next
    const nextX = playPauseX + buttonSize * 1.5;
    if (Math.sqrt((x - nextX) ** 2 + (y - playPauseY) ** 2) < buttonSize / 2) {
        nextVideo();
        saveSettings(); 
        return;
    }

    // Bara de progres click
    const progressBarX = margin;
    const progressBarY = canvasHeight - margin - buttonSize - 10;
    const progressBarWidth = canvasWidth - 2 * margin;
    const progressBarHeight = 10;

    if (
        x > progressBarX &&
        x < progressBarX + progressBarWidth &&
        y > progressBarY &&
        y < progressBarY + progressBarHeight
    ) {
        videoElement.currentTime = ((x - progressBarX) / progressBarWidth) * videoElement.duration;
        saveSettings(); 
        return;
    }

    // Bara de volum click
    const volumeBarX = canvasWidth - margin - 20; // ajustat poz
    const volumeBarY = margin;
    const volumeBarHeight = canvasHeight - 8 * margin; // ajustat height
    const volumeBarWidth = 10; // fixare latime bara

    if (
        x > volumeBarX &&
        x < volumeBarX + volumeBarWidth &&
        y > volumeBarY &&
        y < volumeBarY + volumeBarHeight
    ) {
        // Calcul volum pe baza poz click-ului
        const volumePosition = 1-(y - volumeBarY) / volumeBarHeight;
        videoElement.volume = Math.max(0, Math.min(1, volumePosition));
        saveSettings(); 
        return;
    }
}

function renderVideoToCanvas() {
    contextGrafic.clearRect(0, 0, videoCanvas.width, videoCanvas.height); //reseteaza suprafata canvas-ului

    if (!videoElement.paused && !videoElement.ended) {
        contextGrafic.drawImage(videoElement, 0, 0, videoCanvas.width, videoCanvas.height);
        let imageData = contextGrafic.getImageData(0, 0, videoCanvas.width, videoCanvas.height);
        imageData = applyEffect(imageData);
        contextGrafic.putImageData(imageData, 0, 0);
    } else {
        // daca video-ul este oprit, afiseaza ultimul cadru:
        contextGrafic.drawImage(videoElement, 0, 0, videoCanvas.width, videoCanvas.height); // deseneaza ultima imagine a video-ului pe canvas
    }

    drawControls();
    renderSubtitles();

    requestAnimationFrame(renderVideoToCanvas);
}

function moveVideoUp(index) {
    if (index > 0) {
        [playlist[index], playlist[index - 1]] = [playlist[index - 1], playlist[index]];
        loadVideo(index - 1); 
        updatePlaylistUI(); 
    }
}
function moveVideoDown(index) {
    if (index < playlist.length - 1) {
        [playlist[index], playlist[index + 1]] = [playlist[index + 1], playlist[index]];
        loadVideo(index + 1);
        updatePlaylistUI(); 
    }
}
function deleteVideo(index) {
    playlist.splice(index, 1);  // Îndepărtează elementul de la indexul dat
    if (currentVideoIndex >= index && currentVideoIndex > 0) {
        currentVideoIndex--;  // daca filmul sters era inainte de cel curent
    }
    loadVideo(currentVideoIndex); 
    updatePlaylistUI(); // actualizeaza lista
}

function handleAddVideo(event) {
    const files = event.target.files;
    for (const file of files) {
        const url = URL.createObjectURL(file);
        playlist.push({ src: url, subtitle: null });
        const li = document.createElement('li');
        li.textContent = file.name;
        li.addEventListener('click', () => loadVideo(playlist.length - 1));
        videoList.appendChild(li);
    }
}

function saveSettings() {
    const settings = {
        volume: videoElement.volume, // volumul curent
        currentVideoIndex: currentVideoIndex, // indexul videoclipului curent
        currentTime: videoElement.currentTime // pozitia curenta a videoclipului
    };

    localStorage.setItem('videoPlayerSettings', JSON.stringify(settings)); // localStorage
}
function loadSettings() {
    const savedSettings = localStorage.getItem('videoPlayerSettings'); // citeste setarile salvate

    if (savedSettings) {
        const settings = JSON.parse(savedSettings); // parseaza setarile salvate

        // aplica setarile salvate
        videoElement.volume = settings.volume;
        currentVideoIndex = settings.currentVideoIndex;
        videoElement.currentTime = settings.currentTime;

        loadVideo(currentVideoIndex); // incarca videoclipul coresp indexului
    } else {
        loadVideo(currentVideoIndex); // daca nu sunt setari salvate, incarca primul videoclip
    }
}

let selectedEffect = 'none';

function applyEffect(imageData) {
    const data = imageData.data; //accesez datele pixelilor
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];     
        const g = data[i + 1];
        const b = data[i + 2];

        switch (selectedEffect) {
            case 'grayscale': {
                const gray = 0.3 * r + 0.59 * g + 0.11 * b;
                data[i] = data[i + 1] = data[i + 2] = gray;
                break;
            }
            case 'sepia': {
                data[i] = 0.393 * r + 0.769 * g + 0.189 * b;
                data[i + 1] = 0.349 * r + 0.686 * g + 0.168 * b;
                data[i + 2] = 0.272 * r + 0.534 * g + 0.131 * b;
                break;
            }
            case 'invert': {
                data[i] = 255 - r;
                data[i + 1] = 255 - g;
                data[i + 2] = 255 - b;
                break;
            }
        }
    }
    return imageData;
}


videoCanvas.addEventListener('click', handleCanvasClick);  
  
addVideo.addEventListener('change', handleAddVideo);

effectSelector.addEventListener('change', (e) => {
    selectedEffect = e.target.value; // actualizeaza efectul selectat
});

videoCanvas.addEventListener('mousemove', function(event) {
    const rectangle = videoCanvas.getBoundingClientRect();
    const coordonataMouse = event.clientX - rectangle.left;
    const margin = 20;
    const progressBarWidth = videoCanvas.width - 5.4 * margin; 
    const progressBarX = (videoCanvas.width - progressBarWidth) / 2;

    // verif daca cursorul este deasupra barei de progres
    if (coordonataMouse > progressBarX && coordonataMouse < progressBarX + progressBarWidth) {
        PrevizualizareVideoclip(event); // afis previzualizarea doar cand cursorul este deasupra barei
    } else {
        previewCanvas.style.display = 'none'; // ascund previzualizarea cand cursorul NU este deasupra barei
    }
});

playlist.forEach((video, index) => {
    const li = document.createElement('li');
    li.textContent = video.src.split('/').pop();
    li.addEventListener('click', () => loadVideo(index));
    videoList.appendChild(li);
});

videoElement.addEventListener('ended', () => {
    isPlaying = false;
    nextVideo();  
    saveSettings(); 
});

loadSettings();
loadVideo(currentVideoIndex);
renderVideoToCanvas();