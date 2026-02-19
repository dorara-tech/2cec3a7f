document.addEventListener('DOMContentLoaded', function() {
    const backButton = document.getElementById('back-button');
    
    const savedSettings = localStorage.getItem('tetrisSettings');
    
    if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        
        if (settings.theme && settings.theme !== 'default') {
            document.body.classList.add(`theme-${settings.theme}`);
        }
    }
    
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
    
    if (backButton) {
        backButton.addEventListener('mousedown', function(e) {
            e.preventDefault();
            addPressedEffect(this);
        });
        
        backButton.addEventListener('mouseup', function(e) {
            e.preventDefault();
            removePressedEffect(this);
            window.location.href = '../index.html';
        });
        
        backButton.addEventListener('mouseleave', function() {
            removePressedEffect(this);
        });
        
        backButton.addEventListener('touchstart', function(e) {
            e.preventDefault();
            addPressedEffect(this);
        });
        
        backButton.addEventListener('touchend', function(e) {
            e.preventDefault();
            removePressedEffect(this);
            window.location.href = '../index.html';
        });
    }
});

document.addEventListener('copy', function(e) {
    e.preventDefault();
});

document.addEventListener('cut', function(e) {
    e.preventDefault();
});

document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});