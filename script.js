// ===================================
// DOM Content Loaded
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initCarousel();
    initLanguageSwitcher();
    initPortfolioModal();
    initScrollTopButton();
    initSmoothScroll();
    setCurrentYear();
});

// ===================================
// Navbar Scroll Effect & Mobile Toggle
// ===================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
        
        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
    
    // Active link on scroll
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.scrollY + 150;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// ===================================
// Hero Carousel
// ===================================
let carouselInterval;
let currentSlide = 0;

function initCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const indicatorsContainer = document.getElementById('carouselIndicators');
    
    if (slides.length === 0) return;
    
    // Create indicators
    slides.forEach((_, index) => {
        const indicator = document.createElement('div');
        indicator.classList.add('indicator');
        if (index === 0) indicator.classList.add('active');
        indicator.addEventListener('click', () => goToSlide(index));
        indicatorsContainer.appendChild(indicator);
    });
    
    // Button events
    prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
    });
    
    nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
    });
    
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    const carousel = document.getElementById('heroCarousel');
    
    carousel.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    carousel.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        if (touchEndX < touchStartX - 50) {
            nextSlide();
            resetAutoPlay();
        } else if (touchEndX > touchStartX + 50) {
            prevSlide();
            resetAutoPlay();
        }
    }
    
    // Start autoplay
    startAutoPlay();
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll('.indicator');
    
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    
    slides[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = index;
    
    slides[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
}

function nextSlide() {
    goToSlide(currentSlide + 1);
}

function prevSlide() {
    goToSlide(currentSlide - 1);
}

function startAutoPlay() {
    carouselInterval = setInterval(nextSlide, 5000);
}

function resetAutoPlay() {
    clearInterval(carouselInterval);
    startAutoPlay();
}

// ===================================
// Language Switcher
// ===================================
let currentLang = 'en';

function initLanguageSwitcher() {
    const langButtons = document.querySelectorAll('.lang-btn');
    
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            if (lang !== currentLang) {
                switchLanguage(lang);
                langButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            }
        });
    });
}

function switchLanguage(lang) {
    currentLang = lang;
    const elements = document.querySelectorAll('[data-en]');
    
    elements.forEach(el => {
        const text = el.getAttribute(`data-${lang}`);
        if (text) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = text;
            } else {
                el.textContent = text;
            }
        }
    });
    
    // Update HTML lang attribute
    document.documentElement.lang = lang;
    
    // Update meta tags
    updateMetaTags(lang);
}

function updateMetaTags(lang) {
    const title = document.querySelector('title');
    const description = document.querySelector('meta[name="description"]');
    const keywords = document.querySelector('meta[name="keywords"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    
    if (title && title.dataset[lang]) {
        title.textContent = title.dataset[lang];
    }
    
    if (description && description.dataset[lang]) {
        description.setAttribute('content', description.dataset[lang]);
    }
    
    if (keywords && keywords.dataset[lang]) {
        keywords.setAttribute('content', keywords.dataset[lang]);
    }
    
    if (ogDescription && ogDescription.dataset[lang]) {
        ogDescription.setAttribute('content', ogDescription.dataset[lang]);
    }
}

// ===================================
// Portfolio Modal
// ===================================
let currentImageIndex = 0;
let portfolioImages = [];

function initPortfolioModal() {
    const modal = document.getElementById('imageModal');
    const modalClose = document.getElementById('modalClose');
    const modalPrev = document.getElementById('modalPrev');
    const modalNext = document.getElementById('modalNext');
    const modalImage = document.getElementById('modalImage');
    const modalCounter = document.getElementById('modalCounter');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    
    // Collect all image sources
    portfolioImages = Array.from(portfolioItems).map(item => {
        const img = item.querySelector('img');
        return {
            src: img.src,
            alt: img.alt
        };
    });
    
    // Open modal
    portfolioItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            currentImageIndex = index;
            openModal(modal, modalImage, modalCounter);
        });
    });
    
    // Close modal
    modalClose.addEventListener('click', () => closeModal(modal));
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal);
        }
    });
    
    // Navigation
    modalPrev.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex - 1 + portfolioImages.length) % portfolioImages.length;
        updateModalImage(modalImage, modalCounter);
    });
    
    modalNext.addEventListener('click', () => {
        currentImageIndex = (currentImageIndex + 1) % portfolioImages.length;
        updateModalImage(modalImage, modalCounter);
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (modal.classList.contains('active')) {
            if (e.key === 'ArrowLeft') {
                currentImageIndex = (currentImageIndex - 1 + portfolioImages.length) % portfolioImages.length;
                updateModalImage(modalImage, modalCounter);
            } else if (e.key === 'ArrowRight') {
                currentImageIndex = (currentImageIndex + 1) % portfolioImages.length;
                updateModalImage(modalImage, modalCounter);
            } else if (e.key === 'Escape') {
                closeModal(modal);
            }
        }
    });
    
    // Touch/swipe for modal
    let touchStartX = 0;
    let touchEndX = 0;
    
    modal.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    modal.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchEndX < touchStartX - 50) {
            currentImageIndex = (currentImageIndex + 1) % portfolioImages.length;
            updateModalImage(modalImage, modalCounter);
        } else if (touchEndX > touchStartX + 50) {
            currentImageIndex = (currentImageIndex - 1 + portfolioImages.length) % portfolioImages.length;
            updateModalImage(modalImage, modalCounter);
        }
    });
}

function openModal(modal, modalImage, modalCounter) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    updateModalImage(modalImage, modalCounter);
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function updateModalImage(modalImage, modalCounter) {
    modalImage.src = portfolioImages[currentImageIndex].src;
    modalImage.alt = portfolioImages[currentImageIndex].alt;
    modalCounter.textContent = `${currentImageIndex + 1} / ${portfolioImages.length}`;
}

// ===================================
// Scroll to Top Button
// ===================================
function initScrollTopButton() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });
    
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ===================================
// Smooth Scroll for Anchor Links
// ===================================
function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetId = link.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===================================
// Set Current Year in Footer
// ===================================
function setCurrentYear() {
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
}
