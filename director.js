const bootVideo = document.getElementById('bootVideo');
const introVideo = document.getElementById('introVideo');
const buttonText = document.getElementById('buttonText');

// ---------------------------------------------------------
// ЧТО НУЖНО ПРОВЕРИТЬ И ИЗМЕНИТЬ:
// 1. REQUIRED_CLICKS = 3 (сюжетное требование). Для теста можно поставить 1.
// 2. PAUSE_TIME = 3.9 (на какой секунде видео встанет на паузу).
// ---------------------------------------------------------

const REQUIRED_CLICKS = 3; 
const PAUSE_TIME = 3.9; // Ставим 3.9, чтобы видео точно не успело закончиться (если оно 4 сек)

let isActivated = false; 
let clickCount = 0;
let clickTimer;

// 1. Ловим момент для паузы (когда заканчивается загрузка и появляется кнопка)
bootVideo.addEventListener('timeupdate', function () {
    if (bootVideo.currentTime >= PAUSE_TIME && !bootVideo.paused) {
        bootVideo.pause();
        
        // Как только видео встало на паузу — показываем наш HTML-текст
        buttonText.classList.remove('hidden');
        console.log("Видео на паузе. Ждем клики.");
    }
});

// 2. Ловим клики пользователя
document.body.addEventListener('click', () => {
    // Если уже активировано — ничего не делаем
    if (isActivated) return;

    // Считаем клики только если видео на паузе (т.е. мы на экране с кнопкой)
    if (bootVideo.paused && bootVideo.currentTime > 0) {
        clickCount++;
        console.log(`Клик: ${clickCount} из ${REQUIRED_CLICKS}`);

        // Тактильная отдача (вибрация в Telegram)
        if (window.Telegram && window.Telegram.WebApp.HapticFeedback) {
            window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
        }

        // Сбрасываем счетчик, если пользователь медлит
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => { 
            clickCount = 0; 
            console.log("Счетчик сброшен (слишком медленно).");
        }, 1500);

        // Если набрали нужное количество кликов
        if (clickCount >= REQUIRED_CLICKS) {
            activateSystem();
        }
    }
});

function activateSystem() {
    if (isActivated) return;
    isActivated = true;
    console.log("Система активирована! Запуск intro.mp4");

    // Прячем первый экран
    bootVideo.classList.add('hidden');
    buttonText.classList.add('hidden'); // Прячем текст
    bootVideo.pause();

    // Показываем второе видео (если его файла нет, будет черный экран, но код сработает)
    introVideo.classList.remove('hidden');
    introVideo.currentTime = 0; // Принудительно с начала
    
    // Запускаем со звуком
    introVideo.play().catch(e => console.error("Ошибка звука:", e));
}

// 3. Когда второе видео закончится
introVideo.addEventListener('ended', () => {
    console.log("Видео закончилось. Переход к вводу имени.");
    
    // Временная заглушка для визуальной проверки
    document.body.style.backgroundColor = "white";
    document.body.innerHTML = "<h1 style='color:black; text-align:center; margin-top: 50%; font-family: sans-serif;'>Экран 2: Как тебя зовут?</h1>";
});