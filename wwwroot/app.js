// Словари для мультиязычного интерфейса
const i18n = {
    ru: {
        title: "Генератор кодов",
        subtitle: "Случайные непроизносимые токены без повторений",
        langLabel: "Язык алфавита базы:",
        lengthLabel: "Длина кода:",
        generateBtn: "Сгенерировать",
        generating: "Генерация...",
        placeholder: "Здесь появится код",
        historyTitle: "История генерации (последние 5):",
        copySuccess: "Скопировано в буфер!",
        error: "Ошибка"
    },
    en: {
        title: "Token Generator",
        subtitle: "Random unpronounceable tokens without repetition",
        langLabel: "Base alphabet language:",
        lengthLabel: "Code length:",
        generateBtn: "Generate",
        generating: "Generating...",
        placeholder: "Code will appear here",
        historyTitle: "Generation history (last 5):",
        copySuccess: "Copied to clipboard!",
        error: "Error"
    },
    zh: {
        title: "令牌生成器",
        subtitle: "无重复的随机不可发音令牌",
        langLabel: "基础字母表语言：",
        lengthLabel: "代码长度：",
        generateBtn: "生成",
        generating: "生成中...",
        placeholder: "代码将显示在这里",
        historyTitle: "生成历史（最近5次）：",
        copySuccess: "已复制到剪贴板！",
        error: "错误"
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const lengthSlider = document.getElementById('lengthSlider');
    const lengthValue = document.getElementById('lengthValue');
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const langSelect = document.getElementById('langSelect');
    const resultText = document.getElementById('resultText');
    const statusMessage = document.getElementById('statusMessage');
    
    // Элементы новых фич
    const clockWidget = document.getElementById('clockWidget');
    const historyList = document.getElementById('historyList');
    const themeToggle = document.getElementById('themeToggle');
    const uiLangSelect = document.getElementById('uiLangSelect');
    
    let codesHistory = [];
    let currentUiLang = localStorage.getItem('uiLang') || 'ru';

    // --- Инициализация Темы ---
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        themeToggle.textContent = '🌙';
    }

    themeToggle.addEventListener('click', () => {
        const isLight = document.body.getAttribute('data-theme') === 'light';
        if (isLight) {
            document.body.removeAttribute('data-theme');
            themeToggle.textContent = '☀️';
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.setAttribute('data-theme', 'light');
            themeToggle.textContent = '🌙';
            localStorage.setItem('theme', 'light');
        }
    });

    // --- Инициализация Мультиязычности ---
    uiLangSelect.value = currentUiLang;
    updateUiLanguage(currentUiLang);

    uiLangSelect.addEventListener('change', (e) => {
        currentUiLang = e.target.value;
        localStorage.setItem('uiLang', currentUiLang);
        updateUiLanguage(currentUiLang);
    });

    function updateUiLanguage(lang) {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (i18n[lang][key]) {
                element.textContent = i18n[lang][key];
            }
        });
        
        // Восстанавливаем дефолтное состояние кнопки, если не идет генерация
        if (!generateBtn.disabled) {
            generateBtn.textContent = i18n[lang].generateBtn;
        }
        
        // Если результат пуст, переводим плейсхолдер
        if (resultText.textContent === i18n.ru.placeholder || 
            resultText.textContent === i18n.en.placeholder || 
            resultText.textContent === i18n.zh.placeholder) {
            resultText.textContent = i18n[lang].placeholder;
        }
    }

    // --- Логика часов ---
    function updateClock() {
        const now = new Date();
        // Используем локаль в зависимости от выбранного языка для правильного отображения даты
        const localeMap = { 'ru': 'ru-RU', 'en': 'en-US', 'zh': 'zh-CN' };
        const currentLocale = localeMap[currentUiLang] || 'ru-RU';
        
        const dateStr = now.toLocaleDateString(currentLocale);
        const timeStr = now.toLocaleTimeString(currentLocale);
        clockWidget.textContent = `${dateStr} | ${timeStr}`;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // --- Обновление ползунка ---
    lengthSlider.addEventListener('input', (e) => {
        lengthValue.textContent = e.target.value;
    });

    // --- Генерация капчи ---
    generateBtn.addEventListener('click', async () => {
        const lang = langSelect.value;
        const length = lengthSlider.value;
        
        generateBtn.disabled = true;
        generateBtn.textContent = i18n[currentUiLang].generating;
        statusMessage.textContent = '';

        try {
            const response = await fetch(`/api/generate?lang=${lang}&length=${length}`);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || i18n[currentUiLang].error);
            }

            const data = await response.json();
            resultText.textContent = data.captcha;
            copyBtn.disabled = false;
            
            addToHistory(data.captcha);

        } catch (error) {
            resultText.textContent = i18n[currentUiLang].error;
            statusMessage.style.color = '#f44336';
            statusMessage.textContent = error.message;
        } finally {
            generateBtn.disabled = false;
            generateBtn.textContent = i18n[currentUiLang].generateBtn;
        }
    });

    // --- Копирование ---
    copyBtn.addEventListener('click', () => {
        const textToCopy = resultText.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
            statusMessage.style.color = '#4caf50';
            statusMessage.textContent = i18n[currentUiLang].copySuccess;
            setTimeout(() => { statusMessage.textContent = ''; }, 2000);
        });
    });

    // --- Логика истории ---
    function addToHistory(code) {
        const localeMap = { 'ru': 'ru-RU', 'en': 'en-US', 'zh': 'zh-CN' };
        const currentLocale = localeMap[currentUiLang] || 'ru-RU';
        
        const time = new Date().toLocaleTimeString(currentLocale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        
        codesHistory.unshift({ code, time });
        
        if (codesHistory.length > 5) {
            codesHistory.pop();
        }
        
        renderHistory();
    }

    function renderHistory() {
        historyList.innerHTML = '';
        codesHistory.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `${item.code} <span>${item.time}</span>`;
            historyList.appendChild(li);
        });
    }
});