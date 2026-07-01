document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. LOADING SCREEN & AUTOPLAY INTEGRATION
       ========================================================================== */
    const loadingScreen = document.getElementById('loadingScreen');
    const loaderTextEl = loadingScreen.querySelector('.loader-text');
    const bgMusic = document.getElementById('bgMusic');
    const musicCtrlBtn = document.getElementById('musicCtrlBtn');
    const musicVisualizer = document.getElementById('musicVisualizer');

    function enterPortfolio() {
        if (loadingScreen.classList.contains('fade-out')) return;

        // Setup interaction listeners to bypass autoplay restriction on first user click/tap/keypress
        const startAutoplayOnInteraction = () => {
            if (bgMusic.paused) {
                bgMusic.play()
                    .then(() => {
                        updateMusicUI(true);
                        removeInteractionListeners();
                    })
                    .catch(err => {
                        console.log("Audio play failed on interaction:", err);
                    });
            } else {
                removeInteractionListeners();
            }
        };

        function removeInteractionListeners() {
            document.removeEventListener('click', startAutoplayOnInteraction);
            document.removeEventListener('touchstart', startAutoplayOnInteraction);
            document.removeEventListener('keydown', startAutoplayOnInteraction);
        }

        document.addEventListener('click', startAutoplayOnInteraction);
        document.addEventListener('touchstart', startAutoplayOnInteraction);
        document.addEventListener('keydown', startAutoplayOnInteraction);

        // Try playing background music immediately (in case browser allows autoplay)
        bgMusic.play()
            .then(() => {
                updateMusicUI(true);
                removeInteractionListeners();
            })
            .catch(err => {
                console.log("Autoplay music prevented by browser, waiting for user interaction:", err);
                updateMusicUI(false);
            });
            
        loadingScreen.classList.add('fade-out');
    }

    // Auto-enter portfolio after window loading completes
    window.addEventListener('load', () => {
        setTimeout(() => {
            loaderTextEl.textContent = "SYSTEMS ONLINE";
            loaderTextEl.style.color = "var(--neon-cyan)";
            loaderTextEl.style.textShadow = "0 0 10px rgba(9, 241, 184, 0.5)";
            
            // Auto enter 1 second after systems are online (approx 2.2 seconds total loading)
            setTimeout(() => {
                enterPortfolio();
            }, 1000);
        }, 1200);
    });

    // Fallback timer to force entry after 4 seconds in case load event is delayed
    const fallbackTimeout = setTimeout(() => {
        enterPortfolio();
    }, 4000);


    /* ==========================================================================
       2. MOUSE TRACKING (FOR BACKGROUND PARTICLES)
       ========================================================================== */
    let mouseX = 0, mouseY = 0;
    let isMouseActive = false;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        if (!isMouseActive) {
            isMouseActive = true;
        }
    });


    /* ==========================================================================
       3. INTERACTIVE CANVAS PARTICLES
       ========================================================================== */
    const canvas = document.getElementById('bgParticles');
    const ctx = canvas.getContext('2d');
    
    let particlesArray = [];
    
    // Scale particles count dynamically based on device viewport sizes
    let maxParticles = 65; // Desktop default
    if (window.innerWidth < 768) {
        maxParticles = 25; // Mobile (battery-friendly & smooth)
    } else if (window.innerWidth < 1024) {
        maxParticles = 45; // Tablet
    }
    
    // Resize handler
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Particle Class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1; // particle size
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            // Cycle colors slightly for premium neon design
            const colors = ['#00f2fe', '#b927fc', '#ff007f', '#09f1b8'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.alpha = Math.random() * 0.5 + 0.2;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Boundary checks
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
            
            // Mouse interaction (gravity attraction)
            if (isMouseActive) {
                let dx = mouseX - this.x;
                let dy = mouseY - this.y;
                let distance = Math.hypot(dx, dy);
                if (distance < 150) {
                    // Gentle force towards mouse
                    this.x += dx * 0.005;
                    this.y += dy * 0.005;
                }
            }
        }
        
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            // Add a soft glow behind each particle
            ctx.shadowBlur = 6;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.restore();
        }
    }
    
    // Initialize Particles
    function initParticles() {
        particlesArray = [];
        for (let i = 0; i < maxParticles; i++) {
            particlesArray.push(new Particle());
        }
    }
    initParticles();
    
    // Draw Connections between close particles
    function connectParticles() {
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let distance = Math.hypot(dx, dy);
                
                if (distance < 110) {
                    ctx.save();
                    // Connect opacity based on distance
                    const alpha = (1 - (distance / 110)) * 0.12;
                    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }
    }
    
    // Particle loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particlesArray.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        connectParticles();
        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    /* ==========================================================================
       4. TYPING ANIMATION
       ========================================================================== */
    const typingTextEl = document.getElementById('typingText');
    const words = ["Developer", "Software Engineer", "Java Developer", "Web Designer"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeDelay = 120; // standard typing speed

    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            charIndex--;
            typeDelay = 60; // faster deletion
        } else {
            charIndex++;
            typeDelay = 120;
        }

        typingTextEl.textContent = currentWord.substring(0, charIndex);

        // Word completed
        if (!isDeleting && charIndex === currentWord.length) {
            typeDelay = 2000; // Pause at end of word
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeDelay = 400; // Pause before typing next word
        }

        setTimeout(type, typeDelay);
    }
    // Start typing cycle
    type();


    /* ==========================================================================
       5. 3D TILT EFFECT & HOVER GLOWS
       ========================================================================== */
    const tiltElements = document.querySelectorAll('[data-tilt]');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    tiltElements.forEach(card => {
        // Set dynamic color variables for skill-cards hover borders
        const hoverColor = card.getAttribute('data-color');
        if (hoverColor) {
            card.style.setProperty('--hover-color', hoverColor);
            // Convert HEX to RGB for box-shadows opacity controls
            const hexToRgb = (hex) => {
                const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : null;
            };
            card.style.setProperty('--hover-color-rgb', hexToRgb(hoverColor));
        }

        // Only add 3D tilt interaction on desktop/mouse devices
        if (!isTouchDevice && window.innerWidth >= 768) {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Calculate relative offset percentage (-0.5 to 0.5)
                const xPercent = (x / rect.width) - 0.5;
                const yPercent = (y / rect.height) - 0.5;
                
                // Apply coordinates as CSS variables for radial gradients in CSS
                card.style.setProperty('--x', `${x}px`);
                card.style.setProperty('--y', `${y}px`);
                
                // 3D rotation angles
                const maxTilt = 10; // degrees
                const tiltX = -yPercent * maxTilt;
                const tiltY = xPercent * maxTilt;
                
                card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                // Smooth reset rotation
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            });
        }
    });


    /* ==========================================================================
       6. BUTTON CLICK RIPPLE EFFECT
       ========================================================================== */
    const rippleButtons = document.querySelectorAll('.link-card');
    
    rippleButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Find coordinate offsets inside button
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            
            // Remove element after transition completes
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });


    /* ==========================================================================
       7. SCROLL REVEAL (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target); // Trigger once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before screen entry
    });
    
    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    /* ==========================================================================
       8. EMAIL MODAL HANDLERS
       ========================================================================== */
    const emailTrigger = document.getElementById('emailCardTrigger');
    const emailModal = document.getElementById('emailModal');
    const modalBg = document.getElementById('modalBg');
    const modalLoader = document.getElementById('modalLoader');
    const emailDisplayCard = document.getElementById('emailDisplayCard');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const emailText = document.getElementById('emailText');
    const copyToast = document.getElementById('copyToast');

    // Open Modal Sequence
    emailTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Reset states
        modalLoader.classList.remove('hidden');
        emailDisplayCard.classList.remove('card-active');
        copyToast.classList.remove('toast-active');
        
        // Display modal
        emailModal.classList.add('modal-active');
        
        // Run simulated "secure connection" loading screen sequence (e.g. 1.8 seconds)
        setTimeout(() => {
            modalLoader.classList.add('hidden');
            emailDisplayCard.classList.add('card-active');
        }, 1800);
    });

    // Close Modal Function
    function closeModal() {
        emailModal.classList.remove('modal-active');
        // Wait for CSS transition to finish before hiding card display
        setTimeout(() => {
            emailDisplayCard.classList.remove('card-active');
            modalLoader.classList.remove('hidden');
            copyToast.classList.remove('toast-active');
        }, 500);
    }

    closeModalBtn.addEventListener('click', closeModal);
    modalBg.addEventListener('click', closeModal);

    // Copy to Clipboard logic
    copyEmailBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(emailText.textContent)
            .then(() => {
                copyToast.classList.add('toast-active');
                
                // Change copy icon briefly
                const copyIcon = copyEmailBtn.querySelector('i');
                copyIcon.className = 'fa-solid fa-check';
                copyIcon.style.color = '#09f1b8';
                
                setTimeout(() => {
                    copyToast.classList.remove('toast-active');
                    copyIcon.className = 'fa-regular fa-copy';
                    copyIcon.style.color = '';
                }, 2000);
            })
            .catch(err => {
                console.error('Could not copy text: ', err);
            });
    });

    /* ==========================================================================
       9. EXTERNAL SOCIAL LINKS REDIRECT LOADER
       ========================================================================== */
    const redirectModal = document.getElementById('redirectModal');
    const redirectModalBg = document.getElementById('redirectModalBg');
    const redirectModalLoader = document.getElementById('redirectModalLoader');
    const redirectLoaderStatus = document.getElementById('redirectLoaderStatus');
    let redirectTimeout = null;
    let redirectCloseTimeout = null;

    function closeRedirectModal() {
        if (redirectTimeout) {
            clearTimeout(redirectTimeout);
            redirectTimeout = null;
        }
        if (redirectCloseTimeout) {
            clearTimeout(redirectCloseTimeout);
            redirectCloseTimeout = null;
        }
        redirectModal.classList.remove('modal-active');
        setTimeout(() => {
            redirectModalLoader.classList.remove('hidden');
        }, 500);
    }

    redirectModalBg.addEventListener('click', closeRedirectModal);

    // Event delegation for all target="_blank" links in links-grid
    document.body.addEventListener('click', function(e) {
        const card = e.target.closest('.links-grid a[target="_blank"]');
        if (!card) return;

        e.preventDefault();
        const url = card.getAttribute('href');
        const platform = card.querySelector('h3').textContent;

        // Open redirect modal
        redirectModal.classList.add('modal-active');
        redirectModalLoader.classList.remove('hidden');
        redirectLoaderStatus.textContent = "CONNECTING SECURE PROTOCOL...";

        // Dynamically customize text color and shadow based on the platform signature color
        const platformLower = platform.toLowerCase();
        if (platformLower.includes('facebook')) {
            redirectLoaderStatus.style.color = 'var(--neon-blue)';
            redirectLoaderStatus.style.textShadow = '0 0 10px rgba(var(--neon-blue-rgb), 0.5)';
        } else if (platformLower.includes('telegram') || platformLower.includes('bot')) {
            redirectLoaderStatus.style.color = 'var(--neon-cyan)';
            redirectLoaderStatus.style.textShadow = '0 0 10px rgba(var(--neon-cyan-rgb), 0.5)';
        } else if (platformLower.includes('github')) {
            redirectLoaderStatus.style.color = 'var(--neon-purple)';
            redirectLoaderStatus.style.textShadow = '0 0 10px rgba(var(--neon-purple-rgb), 0.5)';
        } else if (platformLower.includes('zalo')) {
            redirectLoaderStatus.style.color = 'var(--neon-blue)';
            redirectLoaderStatus.style.textShadow = '0 0 10px rgba(var(--neon-blue-rgb), 0.5)';
        } else if (platformLower.includes('gilotex') || platformLower.includes('website') || platformLower.includes('chính thức')) {
            redirectLoaderStatus.style.color = 'var(--neon-orange)';
            redirectLoaderStatus.style.textShadow = '0 0 10px rgba(var(--neon-orange-rgb), 0.5)';
        } else {
            redirectLoaderStatus.style.color = 'var(--neon-pink)';
            redirectLoaderStatus.style.textShadow = '0 0 10px rgba(var(--neon-pink-rgb), 0.5)';
        }

        // Simulate loader animation matching the email connection (1.8 seconds), then redirect
        redirectTimeout = setTimeout(() => {
            window.open(url, '_blank');
            
            // Hide loader and close modal smoothly
            redirectCloseTimeout = setTimeout(() => {
                redirectModalLoader.classList.add('hidden');
                redirectModal.classList.remove('modal-active');
            }, 500);
        }, 1800);
    });

    /* ==========================================================================
       10. MUSIC PLAYER CONTROLLER
       ========================================================================== */
    function updateMusicUI(isPlaying) {
        const icon = musicCtrlBtn.querySelector('i');
        if (isPlaying) {
            icon.className = 'fa-solid fa-pause';
            musicVisualizer.classList.add('playing');
        } else {
            icon.className = 'fa-solid fa-play';
            musicVisualizer.classList.remove('playing');
        }
    }

    musicCtrlBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (bgMusic.paused) {
            bgMusic.play().then(() => updateMusicUI(true));
        } else {
            bgMusic.pause();
            updateMusicUI(false);
        }
    });

    /* ==========================================================================
       11. LIGHT/DARK THEME TOGGLE WITH SMOOTH SLIDING
       ========================================================================== */
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    
    // Check localStorage preference on load
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });

    /* ==========================================================================
       12. TABS SWITCHER & SLIDING TAB INDICATOR
       ========================================================================== */
    const btnProfile = document.getElementById('btnProfile');
    const btnGilotex = document.getElementById('btnGilotex');
    const tabSlider = document.getElementById('tabSlider');
    const profileContainer = document.getElementById('profileContainer');
    const gilotexContainer = document.getElementById('gilotexContainer');

    function moveTabSlider(activeBtn) {
        if (!activeBtn || !tabSlider) return;
        tabSlider.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
        tabSlider.style.width = `${activeBtn.offsetWidth}px`;
    }

    // Initialize tab slider position
    setTimeout(() => {
        moveTabSlider(btnProfile);
    }, 200);

    // Re-align on resize
    window.addEventListener('resize', () => {
        const activeBtn = document.querySelector('.nav-tab-btn.active');
        moveTabSlider(activeBtn);
    });

    function switchView(target) {
        if (target === 'gilotex') {
            if (!gilotexContainer.classList.contains('hidden')) return;
            
            btnProfile.classList.remove('active');
            btnGilotex.classList.add('active');
            moveTabSlider(btnGilotex);
            
            profileContainer.classList.add('fade-out-view');
            
            setTimeout(() => {
                profileContainer.classList.add('hidden');
                profileContainer.classList.remove('fade-out-view');
                
                gilotexContainer.classList.remove('hidden');
                gilotexContainer.classList.add('fade-out-view');
                
                // Force layout recalculation
                gilotexContainer.offsetHeight;
                
                gilotexContainer.classList.remove('fade-out-view');
                gilotexContainer.classList.add('fade-in-view');
                
                // Trigger scroll reveals on the newly visible page
                revealObserver.disconnect();
                const newRevealElements = gilotexContainer.querySelectorAll('.scroll-reveal');
                newRevealElements.forEach(el => revealObserver.observe(el));
            }, 300);
        } else {
            if (!profileContainer.classList.contains('hidden')) return;
            
            btnGilotex.classList.remove('active');
            btnProfile.classList.add('active');
            moveTabSlider(btnProfile);
            
            gilotexContainer.classList.add('fade-out-view');
            
            setTimeout(() => {
                gilotexContainer.classList.add('hidden');
                gilotexContainer.classList.remove('fade-out-view');
                gilotexContainer.classList.remove('fade-in-view');
                
                profileContainer.classList.remove('hidden');
                profileContainer.classList.add('fade-out-view');
                
                // Force layout recalculation
                profileContainer.offsetHeight;
                
                profileContainer.classList.remove('fade-out-view');
                profileContainer.classList.add('fade-in-view');
                
                // Trigger scroll reveals
                revealObserver.disconnect();
                const newRevealElements = profileContainer.querySelectorAll('.scroll-reveal');
                newRevealElements.forEach(el => revealObserver.observe(el));
            }, 300);
        }
    }

    btnProfile.addEventListener('click', () => switchView('profile'));
    btnGilotex.addEventListener('click', () => switchView('gilotex'));

});
