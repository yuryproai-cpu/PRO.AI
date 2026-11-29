// Получаем все элементы
const bootVideo = document.getElementById('bootVideo');
const introVideo = document.getElementById('introVideo');
const buttonText = document.getElementById('buttonText');
const screen1 = document.getElementById('screen1');
const screen2 = document.getElementById('screen2');

const idleVideo = document.getElementById('idleVideo');
const successVideo = document.getElementById('successVideo');
const failVideo = document.getElementById('failVideo');
const uiForm = document.getElementById('uiForm');
const btnConfirm = document.getElementById('btnConfirm');
const btnSkip = document.getElementById('btnSkip');

// НАСТРОЙКИ
const REQUIRED_CLICKS = 3; 
const PAUSE_TIME = 3.5; 

let isActivated = false; 
let clickCount = 0;
let clickTimer;

// --- ЛОГИКА ЭКРАНА 1 (ЗАСТАВКА) ---

bootVideo.addEventListener('timeupdate', function () {
    if (bootVideo.currentTime >= PAUSE_TIME && !bootVideo.paused) {
        bootVideo.pause();
        buttonText.classList.remove('hidden'); 
    }
});

document.body.addEventListener('pointerdown', () => {
    if (isActivated) return;
    if (bootVideo.paused && screen1.style.display !== 'none') {
        clickCount++;
        if (window.Telegram && window.Telegram.WebApp.HapticFeedback) {
            window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
        }
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => { clickCount = 0; }, 1500);
        if (clickCount >= REQUIRED_CLICKS) activateSystem();
    }
});

function activateSystem() {
    if (isActivated) return;
    isActivated = true;
    bootVideo.classList.add('hidden');
    buttonText.classList.add('hidden'); 
    bootVideo.pause();

    introVideo.classList.remove('hidden');
    introVideo.currentTime = 0; 
    introVideo.play().catch(e => console.error("Ошибка звука:", e));
}

// Когда ВСТУПИТЕЛЬНОЕ ВИДЕО заканчивается -> Переход на Экран 2
introVideo.addEventListener('ended', () => {
    screen1.classList.add('hidden'); // Прячем первый экран
    screen2.classList.remove('hidden'); // Показываем второй
    idleVideo.play(); // Запускаем фоновое ожидание
});

// --- ЛОГИКА ЭКРАНА 2 (ВВОД ИМЕНИ) ---

// Обработка кнопки "Подтвердить"
btnConfirm.addEventListener('click', () => {
    if (window.Telegram && window.Telegram.WebApp.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    }
    // Сохраняем имя (пока просто в консоль, потом отправим на сервер)
    const name = document.getElementById('usernameInput').value;
    console.log("Сохранено имя:", name);

    uiForm.classList.add('hidden'); // Прячем форму
    idleVideo.pause(); // Останавливаем фон
    idleVideo.classList.add('hidden');
    
    successVideo.classList.remove('hidden'); // Показываем успех
    successVideo.currentTime = 0;
    successVideo.play();
});

// Обработка кнопки "Пропустить"
btnSkip.addEventListener('click', () => {
    if (window.Telegram && window.Telegram.WebApp.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    }
    uiForm.classList.add('hidden'); // Прячем форму
    idleVideo.pause();
    idleVideo.classList.add('hidden');
    
    failVideo.classList.remove('hidden'); // Показываем обиду
    failVideo.currentTime = 0;
    failVideo.play();
});

// Когда видео "Успех" заканчивается -> Переход на Экран 3 (Био)
successVideo.addEventListener('ended', () => {
    console.log("Переход на Экран 3: Био");
    document.body.innerHTML = "<h1 style='color:white; background:black; height:100%; display:flex; align-items:center; justify-content:center; margin:0; font-family:sans-serif;'>Экран 3: Био</h1>";
});

// Когда видео "Обида" заканчивается -> Переход на "Сломанный кабинет"
failVideo.addEventListener('ended', () => {
    console.log("Переход на Сломанный кабинет");
    document.body.innerHTML = "<h1 style='color:red; background:black; height:100%; display:flex; align-items:center; justify-content:center; margin:0; font-family:sans-serif;'>СЛОМАННЫЙ КАБИНЕТ (Код нарушен!)</h1>";
});