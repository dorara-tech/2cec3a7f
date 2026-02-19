document.addEventListener('DOMContentLoaded', function() {
    const playButton = document.getElementById('play-button');
    const settingsButton = document.getElementById('settings-button');
    const highscoresButton = document.getElementById('highscores-button');
    const helpButton = document.getElementById('help-button');
    const exitButton = document.getElementById('exit-button');
    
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
    
    addClickAndTouchListener(playButton, function() {
        window.location.href = 'pages/game.html';
    });
    
    addClickAndTouchListener(settingsButton, function() {
        window.location.href = 'pages/settings.html';
    });
    
    addClickAndTouchListener(highscoresButton, function() {
        window.location.href = 'pages/highscores.html';
    });
    
    addClickAndTouchListener(helpButton, function() {
        window.location.href = 'pages/help.html';
    });
    
    addClickAndTouchListener(exitButton, function() {
        if (confirm('Apakah Anda yakin ingin keluar dari permainan?')) {
            if (window.close) {
                window.close();
            } else {
                window.location.href = 'about:blank';
            }
        }
    });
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