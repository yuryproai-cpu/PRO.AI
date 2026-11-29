const bootVideo = document.getElementById('bootVideo');
const introVideo = document.getElementById('introVideo');
const buttonText = document.getElementById('buttonText');

// --- НАСТРОЙКИ ---
const REQUIRED_CLICKS = 3; 
const PAUSE_TIME = 3.5; // Останавливаем на 3.5 сек (кнопка висит с 2 до 4 сек)

let isActivated = false; 
let clickCount = 0;
let clickTimer;

// 1. Ловим момент для паузы
bootVideo.addEventListener('timeupdate', function () {
    if (bootVideo.currentTime >= PAUSE_TIME && !bootVideo.paused) {
        bootVideo.pause();
        buttonText.classList.remove('hidden'); // Показываем текст
        console.log("СИСТЕМА: Видео на паузе на " + bootVideo.currentTime + " сек. Ждем клики.");
    }
});

// 2. Ловим касания/клики (pointerdown работает и на ПК, и на телефонах)
document.body.addEventListener('pointerdown', () => {
    if (isActivated) return;

    // Считаем клики, только если видео на паузе
    if (bootVideo.paused) {
        clickCount++;
        console.log("КЛИК: " + clickCount + " из " + REQUIRED_CLICKS);

        // Вибрация
        if (window.Telegram && window.Telegram.WebApp.HapticFeedback) {
            window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
        }

        // Сброс, если пользователь медлит
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => { 
            clickCount = 0; 
            console.log("СЧЕТЧИК СБРОШЕН (слишком медленно).");
        }, 1500);

        // Активация
        if (clickCount >= REQUIRED_CLICKS) {
            activateSystem();
        }
    }
});

function activateSystem() {
    if (isActivated) return;
    isActivated = true;
    console.log("УСПЕХ: Система активирована!");

    bootVideo.classList.add('hidden');
    buttonText.classList.add('hidden'); 
    bootVideo.pause();

    introVideo.classList.remove('hidden');
    introVideo.currentTime = 0; 
    
    // Запуск второго видео
    introVideo.play().catch(e => {
        console.error("ОШИБКА: Не удалось запустить intro.mp4 (возможно, файла нет):", e);
        
        // Если файла intro.mp4 нет, покажем большой зеленый текст, чтобы вы видели, что клики сработали
        document.body.innerHTML = "<div style='color:#00ff00; background:black; width:100%; height:100%; display:flex; justify-content:center; align-items:center; font-size:24px; text-align:center; padding:20px; box-sizing:border-box; font-family:sans-serif;'>КЛИКИ СРАБОТАЛИ!<br><br>(Но файл intro.mp4 пока не готов)</div>";
    });
}

// 3. Переход после второго видео
introVideo.addEventListener('ended', () => {
    console.log("УСПЕХ: Второе видео закончилось. Переход на Экран 2.");
    document.body.style.backgroundColor = "white";
    document.body.innerHTML = "<h1 style='color:black; text-align:center; margin-top: 50%; font-family: sans-serif;'>Экран 2: Как тебя зовут?</h1>";
});