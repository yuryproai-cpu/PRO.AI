const bootVideo = document.getElementById('bootVideo');
const introVideo = document.getElementById('introVideo');
const buttonText = document.getElementById('buttonText');

// --- НАСТРОЙКИ ---
const REQUIRED_CLICKS = 3; 
const PAUSE_TIME = 3.5; 

let isActivated = false; 
let clickCount = 0;
let clickTimer;

// 1. Ловим момент для паузы на красной кнопке
bootVideo.addEventListener('timeupdate', function () {
    if (bootVideo.currentTime >= PAUSE_TIME && !bootVideo.paused) {
        bootVideo.pause();
        buttonText.classList.remove('hidden'); 
        console.log("СИСТЕМА: Видео на паузе. Ждем клики.");
    }
});

// 2. Ловим касания/клики
document.body.addEventListener('pointerdown', () => {
    if (isActivated) return;

    if (bootVideo.paused) {
        clickCount++;
        console.log("КЛИК: " + clickCount + " из " + REQUIRED_CLICKS);

        // Вибрация
        if (window.Telegram && window.Telegram.WebApp.HapticFeedback) {
            window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
        }

        // Сброс, если медлит
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => { clickCount = 0; }, 1500);

        // Активация
        if (clickCount >= REQUIRED_CLICKS) {
            activateSystem();
        }
    }
});

// 3. Запуск второго видео
function activateSystem() {
    if (isActivated) return;
    isActivated = true;
    console.log("УСПЕХ: Система активирована! Запуск intro.mp4");

    // Прячем первый экран и текст
    bootVideo.classList.add('hidden');
    buttonText.classList.add('hidden'); 
    bootVideo.pause();

    // Показываем второе видео
    introVideo.classList.remove('hidden');
    introVideo.currentTime = 0; 
    
    // Запуск
    introVideo.play().catch(e => {
        console.error("ОШИБКА: Не удалось запустить intro.mp4:", e);
        document.body.innerHTML = "<div style='color:#ff0000; background:black; width:100%; height:100%; display:flex; justify-content:center; align-items:center; font-size:24px; text-align:center; padding:20px; box-sizing:border-box; font-family:sans-serif;'>ОШИБКА ЗАПУСКА ВИДЕО.<br><br>Проверьте, что файл intro.mp4 загружен.</div>";
    });
}

// 4. Переход после окончания второго видео
introVideo.addEventListener('ended', () => {
    console.log("УСПЕХ: Видео intro.mp4 закончилось. Переход на Экран 2.");
    
    // Временная заглушка для проверки перехода
    document.body.style.backgroundColor = "white";
    document.body.innerHTML = "<h1 style='color:black; text-align:center; margin-top: 50%; font-family: sans-serif;'>Экран 2: Как тебя зовут?</h1>";
});