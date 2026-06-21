// Bajaj Almond Drops Scroll Animation Core JS

// DOM Elements
const preloader = document.getElementById('preloader');
const loaderPercentage = document.getElementById('loader-percentage');
const ringProgress = document.getElementById('ring-progress');
const header = document.querySelector('.main-header');

const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');


const frameCounter = document.getElementById('frame-counter');
const scrollIndicatorBar = document.getElementById('scroll-indicator-bar');

const slides = document.querySelectorAll('.overlay-text');
const animationViewport = document.getElementById('animation-viewport');

// Animation State
const totalFrames = 198;
const images = [];
let loadedCount = 0;
let currentFrameIndex = 0;
let isLoaded = false;


// Preload Images
function preloadImages() {
    document.body.classList.add('loading');
    
    // Total perimeter of SVG progress ring (2 * PI * r) where r = 45
    const ringStrokeLength = 283;
    
    for (let i = 1; i <= totalFrames; i++) {
        const img = new Image();
        // Zero pad filename: ezgif-frame-001.jpg, ezgif-frame-002.jpg ...
        const frameNum = String(i).padStart(3, '0');
        img.src = `frames/ezgif-frame-${frameNum}.jpg`;
        
        img.onload = () => {
            loadedCount++;
            const progress = loadedCount / totalFrames;
            const percentage = Math.round(progress * 100);
            
            // Update percentage text
            loaderPercentage.textContent = `${percentage}%`;
            
            // Update SVG progress ring
            const offset = ringStrokeLength - (ringStrokeLength * progress);
            ringProgress.style.strokeDashoffset = offset;
            
            if (loadedCount === totalFrames) {
                onAllImagesLoaded();
            }
        };

        img.onerror = () => {
            console.error(`Failed to load frame ${i} at ${img.src}`);
            // Still count it to prevent blocking the loader completely
            loadedCount++;
            if (loadedCount === totalFrames) {
                onAllImagesLoaded();
            }
        };
        
        images.push(img);
    }
}

// Handle complete load
function onAllImagesLoaded() {
    isLoaded = true;
    document.body.classList.remove('loading');
    preloader.classList.add('fade-out');
    
    // Initial size setting and draw first frame
    resizeCanvas();
    renderFrame(0);
}

// Draw frame on canvas (maintain aspect ratio / contain)
function renderFrame(index) {
    if (!images[index] || !isLoaded) return;
    
    const img = images[index];
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Aspect Ratio Calculations (Custom zoom for portrait screens to make the product prominent)
    let ratio;
    const isPortrait = canvasWidth < canvasHeight;
    
    if (isPortrait) {
        // Scale the image based on height (75% of screen height)
        // to make the product bottle stand out on mobile without being cut off
        const targetHeight = canvasHeight * 0.75;
        ratio = targetHeight / img.height;
        
        // If the scaled width is smaller than the canvas width, fallback to cover
        if (img.width * ratio < canvasWidth) {
            ratio = canvasWidth / img.width;
        }
    } else {
        // Desktop view - standard contain method
        ratio = Math.min(canvasWidth / img.width, canvasHeight / img.height);
    }
    
    const newWidth = img.width * ratio;
    const newHeight = img.height * ratio;
    
    // Center alignment offsets
    const x = (canvasWidth - newWidth) / 2;
    const y = (canvasHeight - newHeight) / 2;
    
    ctx.drawImage(img, x, y, newWidth, newHeight);
    
    // Update active index
    currentFrameIndex = index;
    
    // Update floating stats
    const frameString = String(index + 1).padStart(3, '0');
    frameCounter.textContent = `Frame: ${frameString} / ${totalFrames}`;
    
    const percentage = (index / (totalFrames - 1)) * 100;
    scrollIndicatorBar.style.width = `${percentage}%`;
}

// Map scroll position to current frame
function handleScroll() {
    if (!isLoaded) return;
    
    // Header Style change on scroll
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    // Determine scroll progress inside the animation container
    const viewportRect = animationViewport.getBoundingClientRect();
    const scrollTop = -viewportRect.top;
    const scrollHeight = viewportRect.height - window.innerHeight;
    
    // Clamp fraction between 0 and 1
    let scrollFraction = scrollTop / scrollHeight;
    if (scrollFraction < 0) scrollFraction = 0;
    if (scrollFraction > 1) scrollFraction = 1;
    
    // Map scroll percentage to frame index
    const frameIndex = Math.min(
        totalFrames - 1,
        Math.floor(scrollFraction * totalFrames)
    );
    
    // Draw frame
    requestAnimationFrame(() => {
        renderFrame(frameIndex);
        updateActiveSlide(scrollFraction * 100);
    });
}

// Update text overlays based on progress percentage
function updateActiveSlide(percentage) {
    slides.forEach(slide => {
        const start = parseFloat(slide.dataset.start);
        const end = parseFloat(slide.dataset.end);
        
        if (percentage >= start && percentage <= end) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });
}

// Resize Canvas to fit its layout dimensions dynamically
function resizeCanvas() {
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    // Re-render current frame on resize
    renderFrame(currentFrameIndex);
}

// Mobile navigation drawer toggle functionality
const mobileToggle = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.classList.toggle('loading'); // Blocks background scrolling
    });

    // Close menu when clicking links
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link, .btn-shop-mobile');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.classList.remove('loading');
        });
    });
}

// Event Listeners
window.addEventListener('scroll', handleScroll);
window.addEventListener('resize', resizeCanvas);

// Start preloading frames on window load
window.addEventListener('DOMContentLoaded', preloadImages);
