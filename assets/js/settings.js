document.addEventListener('DOMContentLoaded', function() {
    const saveButton = document.getElementById('save-button');
    const backButton = document.getElementById('back-button');
    const difficultySelect = document.getElementById('difficulty');
    const themeSelect = document.getElementById('theme');
    const musicSlider = document.getElementById('music');
    const soundSlider = document.getElementById('sound');
    
    function addPressedEffect(button) {
        if (button) {
            button.classList.add('pressed');
        }
    }
    
    function removePressedEffect(button) {
        if (button) {
            button.classList.remove('pressed');
        }
    }
    
    function addClickAndTouchListener(element, handler) {
        if (element) {
            element.addEventListener('mousedown', function(e) {
                e.preventDefault();
                addPressedEffect(this);
            });
            
            element.addEventListener('mouseup', function(e) {
                e.preventDefault();
                removePressedEffect(this);
                handler.call(this);
            });
            
            element.addEventListener('mouseleave', function() {
                removePressedEffect(this);
            });
            
            element.addEventListener('touchstart', function(e) {
                e.preventDefault();
                addPressedEffect(this);
            });
            
            element.addEventListener('touchend', function(e) {
                e.preventDefault();
                removePressedEffect(this);
                handler.call(this);
            });
        }
    }
    
    function addFormElementListeners(element) {
        if (element) {
            element.addEventListener('mousedown', function() {
                if (this.tagName === 'SELECT' || this.tagName === 'INPUT') {
                    addPressedEffect(this.closest('.setting-item') || this);
                }
            });
            
            element.addEventListener('mouseup', function() {
                if (this.tagName === 'SELECT' || this.tagName === 'INPUT') {
                    removePressedEffect(this.closest('.setting-item') || this);
                }
            });
            
            element.addEventListener('touchstart', function() {
                if (this.tagName === 'SELECT' || this.tagName === 'INPUT') {
                    addPressedEffect(this.closest('.setting-item') || this);
                }
            });
            
            element.addEventListener('touchend', function() {
                if (this.tagName === 'SELECT' || this.tagName === 'INPUT') {
                    removePressedEffect(this.closest('.setting-item') || this);
                }
            });
        }
    }
    
    addFormElementListeners(difficultySelect);
    addFormElementListeners(themeSelect);
    addFormElementListeners(musicSlider);
    addFormElementListeners(soundSlider);
    
    loadSettings();
    applySettings();
    
    addClickAndTouchListener(saveButton, function() {
        saveSettings();
        applySettings();
        const notification = document.createElement('div');
        notification.textContent = 'Pengaturan telah disimpan!';
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.left = '50%';
        notification.style.transform = 'translateX(-50%)';
        notification.style.backgroundColor = '#4cc9f0';
        notification.style.color = 'white';
        notification.style.padding = '10px 20px';
        notification.style.borderRadius = '5px';
        notification.style.zIndex = '1000';
        notification.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
        notification.style.fontSize = '1rem';
        notification.style.fontWeight = 'bold';
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 2000);
    });
    
    addClickAndTouchListener(backButton, function() {
        window.location.href = '../index.html';
    });
    
    function saveSettings() {
        const settings = {
            difficulty: difficultySelect ? difficultySelect.value : 'medium',
            theme: themeSelect ? themeSelect.value : 'default',
            music: musicSlider ? musicSlider.value : 50,
            sound: soundSlider ? soundSlider.value : 80
        };
        
        localStorage.setItem('tetrisSettings', JSON.stringify(settings));
    }
    
    function loadSettings() {
        const savedSettings = localStorage.getItem('tetrisSettings');
        
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            
            if (difficultySelect) difficultySelect.value = settings.difficulty || 'medium';
            if (themeSelect) themeSelect.value = settings.theme || 'default';
            if (musicSlider) musicSlider.value = settings.music || 50;
            if (soundSlider) soundSlider.value = settings.sound || 80;
        }
    }
    
    function applySettings() {
        const savedSettings = localStorage.getItem('tetrisSettings');
        
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            
            document.body.className = '';
            if (settings.theme && settings.theme !== 'default') {
                document.body.classList.add(`theme-${settings.theme}`);
            }
        }
    }
});

document.addEventListener('scroll', function(e) {
    e.preventDefault();
    window.scrollTo(0, 0);
}, { passive: false });

document.addEventListener('touchstart', function(e) {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
}, { passive: false });

document.addEventListener('touchmove', function(e) {
    e.preventDefault();
}, { passive: false });

document.addEventListener('touchend', function(e) {
    e.preventDefault();
}, { passive: false });

document.addEventListener('wheel', function(e) {
    e.preventDefault();
}, { passive: false });

document.addEventListener('keydown', function(e) {
    if ([32, 33, 34, 35, 36, 37, 38, 39, 40].includes(e.keyCode)) {
        e.preventDefault();
    }
}, false);