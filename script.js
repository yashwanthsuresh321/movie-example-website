// Get modal elements
const modal = document.getElementById("trailerModal");
const trailerFrame = document.getElementById("trailerFrame");
const closeBtn = document.querySelector(".close"); // Ensure this selector is correct if you have multiple close buttons
const watchlist = [];

// In script.js

// You must ensure the necessary modal elements are correctly identified globally:
// const modal = document.getElementById("trailerModal");
// const trailerFrame = document.getElementById("trailerFrame");

// ===== TRAILER BUTTONS (FINAL ROBUST FIX) =====
document.querySelectorAll(".trailer-btn, .hero-trailer-btn").forEach(button => {
    button.addEventListener("click", (e) => {
        e.stopPropagation();
        
        let trailerUrl = button.getAttribute("data-trailer");

        if (trailerUrl) {
            
            // --- CRITICAL FIX: Standardize URL to ensure domain and /embed/ path are perfect ---
            
            // 1. Use regex to reliably extract the 11-character Video ID from any YouTube link format
            const videoIdMatch = trailerUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})(?:\S+)?/);
            
            if (videoIdMatch && videoIdMatch[1]) {
                const videoId = videoIdMatch[1];
                
                // 2. Reconstruct the URL using the required, strict format (https://www.youtube.com/embed/)
                trailerUrl = `https://www.youtube.com/embed/${videoId}`;
            } else {
                // Fallback: Ensure https://www. is present if link is just an embed link
                if (!trailerUrl.startsWith('https://www.youtube.com') && trailerUrl.includes('youtube.com')) {
                    trailerUrl = trailerUrl.replace('https://youtube.com', 'https://www.youtube.com');
                }
            }
            // ---------------------------------------------------------------------------------

            // Check if modal and trailerFrame exist before using them
            if (modal && trailerFrame) {
                trailerFrame.src = ""; // reset first
                
                // Append autoplay and other parameters for clean playback
                trailerFrame.src = trailerUrl + "?autoplay=1&rel=0";
                
                modal.style.display = "block";
                document.body.style.overflow = "hidden";
            } else {
                console.error("Trailer modal elements not found.");
            }
        }
    });
});

// ===== PLOT BUTTONS =====
document.querySelectorAll(".plot-btn, .hero-plot-btn").forEach(button => {
    button.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetOverlay = document.querySelector(button.dataset.target);
        if (targetOverlay) {
            targetOverlay.classList.add("active");
            document.body.style.overflow = "hidden";
        }
    });
});

// ===== WATCHLIST BUTTONS (UPDATED) =====
document.querySelectorAll(".watchlist-btn, .hero-watchlist-btn").forEach(button => {
    button.addEventListener("click", (e) => {
        e.stopPropagation();

        // Determine if it's a hero slide or a movie card
        const heroSlide = button.closest(".hero-slide");
        const movieCard = button.closest(".movie-card");
        
        let movieData = {};
        let isNew = true;

        if (heroSlide) {
            // Data extraction for Hero Slide
            const title = heroSlide.querySelector(".hero-title").textContent;
            const posterUrl = heroSlide.querySelector(".hero-banner-image").src;
            movieData = { title, posterUrl };
            
            // Check if already exists
            isNew = !watchlist.some(m => m.title === title);

        } else if (movieCard) {
            // Data extraction for standard Movie Card (Needs full data from the HTML, 
            // but we'll use placeholders as the original movie cards were removed.)
            const title = movieCard.querySelector(".movie-title").textContent;
            const posterUrl = movieCard.querySelector(".poster-container img").src;
            movieData = { title, posterUrl };
            
            isNew = !watchlist.some(m => m.title === title);
        }
        
        if (isNew) {
            watchlist.push(movieData);
            showNotification(`"${movieData.title}" added to Watchlist!`);
            renderWatchlist(); // Update the displayed list
        } else {
            showNotification(`"${movieData.title}" is already in your Watchlist!`);
        }
    });
});

// ===== CLOSE PLOT OVERLAYS =====
document.querySelectorAll(".close-plot").forEach(button => {
    button.addEventListener("click", (e) => {
        e.stopPropagation();
        const plotOverlay = button.closest(".plot-overlay");
        if (plotOverlay) {
            plotOverlay.classList.remove("active");
            document.body.style.overflow = "auto";
        }
    });
});

// Close plot overlay when clicking outside
document.querySelectorAll(".plot-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
            overlay.classList.remove("active");
            document.body.style.overflow = "auto";
        }
    });
});

// Function to show a custom toast notification
function showNotification(message) {
    const notificationToast = document.getElementById("watchlist-notification");
    const notificationText = document.getElementById("notification-text");

    if (notificationToast && notificationText) {
        // Set message text
        notificationText.textContent = message;

        // Show the toast
        notificationToast.classList.add('show');
        
        // Hide the toast after 3 seconds
        setTimeout(() => {
            notificationToast.classList.remove('show');
        }, 3000);
    }
}

// ===== CLOSE TRAILER MODAL =====
if (closeBtn) {
    closeBtn.addEventListener("click", () => {
        if (modal && trailerFrame) {
            modal.style.display = "none";
            trailerFrame.src = "";
            document.body.style.overflow = "auto";
        }
    });
}

window.addEventListener("click", (event) => {
    if (modal && event.target === modal) {
        modal.style.display = "none";
        trailerFrame.src = "";
        document.body.style.overflow = "auto";
    }
});

// ===== HERO SLIDER (CAROUSEL) - REVISED LOGIC =====
const heroSlides = document.querySelectorAll(".hero-slide");
const heroArrowLeft = document.querySelector(".hero-arrow-left");
const heroArrowRight = document.querySelector(".hero-arrow-right");

let currentHeroSlideIndex = 0;
const slideIntervalTime = 5000; // 5 seconds for slide display
const animationDuration = 1000; // 1 second, matches CSS transition
let heroAutoSlideInterval; // Variable to hold the interval ID

// Function to initialize and display a specific slide
// Function to initialize and display a specific slide
function displaySlide(index) {
    // Reset all slides instantly to hidden state
    heroSlides.forEach((slide) => {
        slide.style.transition = 'none'; // Disable transition for instant reset
        slide.style.opacity = '0';
        slide.style.transform = 'translateX(100%)'; // Hidden off-screen right
        slide.style.zIndex = '1';
        slide.style.pointerEvents = 'none';
        void slide.offsetWidth; // Force reflow
    });

    const targetSlide = heroSlides[index];
    if (targetSlide) {
        // Prepare the target slide for animation (start from the right)
        targetSlide.style.transform = 'translateX(100%)'; 
        targetSlide.style.opacity = '0'; 

        void targetSlide.offsetWidth; // Force reflow before animating
        
        // Animate the slide in
        requestAnimationFrame(() => {
            targetSlide.style.transition = `opacity ${animationDuration / 1000}s ease-in-out, transform ${animationDuration / 1000}s ease-in-out`;
            targetSlide.style.opacity = '1';
            targetSlide.style.transform = 'translateX(0)'; // Slide into center
            targetSlide.style.zIndex = '2'; // Bring to front
            targetSlide.style.pointerEvents = 'all'; // Enable interactions
        });
    }
    currentHeroSlideIndex = index; // Update current index
}

// Function to advance to the next slide with animation
function advanceSlide() {
    const oldSlideIndex = currentHeroSlideIndex;
    let newSlideIndex = (currentHeroSlideIndex + 1) % heroSlides.length;
    animateSlideChange(oldSlideIndex, newSlideIndex, 'next');
}

// Function to go to the previous slide with animation
function retreatSlide() {
    const oldSlideIndex = currentHeroSlideIndex;
    let newSlideIndex = (currentHeroSlideIndex - 1 + heroSlides.length) % heroSlides.length;
    animateSlideChange(oldSlideIndex, newSlideIndex, 'prev');
}

// Unified function to handle slide animation
// Unified function to handle slide animation
function animateSlideChange(oldIndex, newIndex, direction) {
    const currentSlideElement = heroSlides[oldIndex];
    const nextSlideElement = heroSlides[newIndex];

    if (!currentSlideElement || !nextSlideElement) return;

    // 1. Prepare the outgoing slide for transition
    currentSlideElement.style.transition = `opacity ${animationDuration / 1000}s ease-in-out, transform ${animationDuration / 1000}s ease-in-out`;
    currentSlideElement.style.pointerEvents = 'none';

    // 2. Prepare the incoming slide instantly, off-screen
    nextSlideElement.style.transition = 'none'; // Disable transition for instant positioning
    nextSlideElement.style.opacity = '0';
    if (direction === 'next') {
        nextSlideElement.style.transform = 'translateX(100%)'; // Start from right
    } else { // 'prev'
        nextSlideElement.style.transform = 'translateX(-100%)'; // Start from left
    }
    nextSlideElement.style.zIndex = '2'; // Bring the new slide immediately to the front
    nextSlideElement.style.pointerEvents = 'none';
    
    void nextSlideElement.offsetWidth; // Force reflow

    // 3. Animate both slides simultaneously
    requestAnimationFrame(() => {
        // Animate the current slide out
        currentSlideElement.style.opacity = '0';
        if (direction === 'next') {
            currentSlideElement.style.transform = 'translateX(-100%)'; // Move off-screen left
        } else { // 'prev'
            currentSlideElement.style.transform = 'translateX(100%)'; // Move off-screen right
        }
        
        // Animate the next slide in
        nextSlideElement.style.transition = `opacity ${animationDuration / 1000}s ease-in-out, transform ${animationDuration / 1000}s ease-in-out`;
        nextSlideElement.style.opacity = '1';
        nextSlideElement.style.transform = 'translateX(0)'; // Slide into center
    });

    // 4. Clean up the outgoing slide after the animation completes
    setTimeout(() => {
        currentSlideElement.style.transition = 'none';
        currentSlideElement.style.zIndex = '1'; // Push to back
        currentSlideElement.style.transform = 'translateX(100%)'; // Reset to default off-screen right
        nextSlideElement.style.pointerEvents = 'all'; // Re-enable pointer events on the new slide
    }, animationDuration + 50);

    currentHeroSlideIndex = newIndex; // Update the global index
}

// Functions to start and stop auto-sliding
function startAutoSlide() {
    if (heroSlides.length > 1) {
        heroAutoSlideInterval = setInterval(advanceSlide, slideIntervalTime);
    }
}

function stopAutoSlide() {
    clearInterval(heroAutoSlideInterval);
}


// Event listeners for hero navigation arrows (FIXED LOGIC)
// Event listeners for hero navigation arrows (ROBUST FIXED LOGIC)
if (heroArrowLeft && heroArrowRight) {
    
    // The delay should be based on the slideIntervalTime 
    // to keep the overall rhythm predictable.
    const manualInteractionDelay = slideIntervalTime; // 5000ms

    const restartAutoSlide = () => {
        stopAutoSlide(); 
        
        // Restart the full auto-slide timer after the manual interaction delay.
        // This ensures the time gap is always 5 seconds (or whatever slideIntervalTime is).
        setTimeout(startAutoSlide, manualInteractionDelay); 
    };

    heroArrowLeft.addEventListener('click', () => {
        stopAutoSlide(); // Stop the current timer
        retreatSlide(); // Perform the manual slide change
        restartAutoSlide(); // Restart timer after the full delay
    });

    heroArrowRight.addEventListener('click', () => {
        stopAutoSlide(); // Stop the current timer
        advanceSlide(); // Perform the manual slide change
        restartAutoSlide(); // Restart timer after the full delay
    });
}

// Pause auto-slide on hover over the hero slider container
// Pause auto-slide on hover over the hero slider container
const heroSliderContainer = document.querySelector('.hero-slider');
if (heroSliderContainer) {
    
    // We will use a flag and a timer to control restarting
    let hoverRestartTimer;

    heroSliderContainer.addEventListener('mouseenter', () => {
        // Clear any pending restart timer and stop the active timer immediately
        clearTimeout(hoverRestartTimer);
        stopAutoSlide();
    });

    heroSliderContainer.addEventListener('mouseleave', () => {
        // Clear any existing timer to prevent double-firing
        clearTimeout(hoverRestartTimer);
        
        // Restart the auto-slide only after the full slide interval duration (or animation duration)
        // This ensures the slide does not fire automatically right after a quick mouse-out.
        const restartDelay = slideIntervalTime; // Use the full 5000ms interval for consistency
        
        hoverRestartTimer = setTimeout(startAutoSlide, restartDelay);
    });
}


// ===== MOVIE SECTION SCROLL ARROWS (FIXED) =====
document.querySelectorAll(".nav-arrow").forEach(arrow => {
    arrow.addEventListener("click", (e) => {
        // Find the movie-scroll container relative to the clicked arrow's parent section
        const scrollContainer = arrow.closest(".movie-section").querySelector(".movie-scroll");
        
        // Determine the amount to scroll. We'll use a fixed value 
        // that approximates the width of 4-5 movie cards for a substantial scroll.
        const scrollAmount = 800; 

        if (scrollContainer) {
            if (arrow.classList.contains("nav-arrow-left")) {
                // Scroll left (backward)
                scrollContainer.scrollBy({ left: -scrollAmount, behavior: "smooth" });
            } else {
                // Scroll right (forward)
                scrollContainer.scrollBy({ left: scrollAmount, behavior: "smooth" });
            }
        }
    });
});

// ===== HORIZONTAL DRAG SCROLL (PC + MOBILE) =====
document.querySelectorAll(".movie-scroll").forEach(movieScroll => {
    let isDown = false;
    let startX;
    let scrollLeft;

    movieScroll.addEventListener("mousedown", (e) => {
        isDown = true;
        startX = e.pageX - movieScroll.offsetLeft;
        scrollLeft = movieScroll.scrollLeft;
        movieScroll.style.cursor = "grabbing";
    });

    movieScroll.addEventListener("mouseleave", () => {
        isDown = false;
        movieScroll.style.cursor = "grab";
    });

    movieScroll.addEventListener("mouseup", () => {
        isDown = false;
        movieScroll.style.cursor = "grab";
    });

    movieScroll.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - movieScroll.offsetLeft;
        const walk = (x - startX) * 2;
        movieScroll.scrollLeft = scrollLeft - walk;
    });

    // Touch events
    movieScroll.addEventListener("touchstart", (e) => {
        startX = e.touches[0].pageX - movieScroll.offsetLeft;
        scrollLeft = movieScroll.scrollLeft;
    });

    movieScroll.addEventListener("touchmove", (e) => {
        if (e.touches.length !== 1) return;
        const x = e.touches[0].pageX - movieScroll.offsetLeft;
        const walk = (x - startX) * 2;
        movieScroll.scrollLeft = scrollLeft - walk;
    });
});

// ===== ESCAPE KEY (Close overlays + modal) =====
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (modal && modal.style.display === "block") {
            modal.style.display = "none";
            trailerFrame.src = "";
            document.body.style.overflow = "auto";
        }
        document.querySelectorAll(".plot-overlay.active").forEach(overlay => {
            overlay.classList.remove("active");
            document.body.style.overflow = "auto";
        });
    }
});

// ===== NAVBAR SCROLL EFFECT =====
window.addEventListener("scroll", () => {
    const nav = document.querySelector(".main-nav");
    if (nav) { // Check if nav exists
        if (window.scrollY > 50) {
            nav.classList.add("scrolled");
        } else {
            nav.classList.remove("scrolled");
        }
    }
});

// ===== SMOOTH SCROLLING FOR FOOTER NAVIGATION =====
document.querySelectorAll('.footer-section a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const targetId = this.getAttribute("href");
        if (targetId === "#") return;
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const nav = document.querySelector(".main-nav");
            const navHeight = nav ? nav.offsetHeight : 0; // Get nav height safely
            const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;
            window.scrollTo({ top: targetPosition, behavior: "smooth" });
            history.pushState(null, null, targetId);
        }
    });
});

// ===== FOOTER "HOME" LINK SCROLL TO TOP =====
document.querySelectorAll('.footer-section a[href="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        history.pushState(null, null, " ");
    });
});

// --- SIGNUP MODAL HANDLER ---
const signupModal = document.getElementById("signupModal");
const signupForm = document.getElementById("signupForm");
const welcomeUsernameSpan = document.getElementById("welcomeUsername");
const mainNav = document.querySelector(".main-nav"); // Get the navigation bar

// 1. Show modal on page load
if (signupModal) {
    signupModal.style.display = "flex";
    document.body.style.overflow = "hidden"; // Prevent scrolling behind modal
    
    // Temporarily hide the fixed nav bar while the modal is visible
    if (mainNav) {
        mainNav.style.zIndex = '0'; 
    }
}

// 2. Handle form submission
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('signupUsername').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value.trim();

        if (validateSignup(username, email, password)) {
            // Success: Registration successful
            
            // 1. Hide the modal and restore scrolling
            signupModal.style.display = "none";
            document.body.style.overflow = "auto";
            
            // 2. Display username in the navigation bar
            welcomeUsernameSpan.textContent = `🍿${username}`;
            welcomeUsernameSpan.style.display = 'inline';
            
            // 3. Restore the fixed nav bar's z-index
            if (mainNav) {
                mainNav.style.zIndex = '1000'; 
            }
            
            showNotification(`Registration successful! Welcome, ${username}.`);
        } else {
            // Validation failed, errors are already shown by validateSignup function
            console.log("Validation failed.");
        }
    });
}

// Function to validate the signup form fields
function validateSignup(username, email, password) {
    let isValid = true;

    // --- Username Constraints ---
    if (username.length < 3) {
        document.getElementById('usernameError').textContent = 'Username must be at least 3 characters.';
        isValid = false;
    } else {
        document.getElementById('usernameError').textContent = '';
    }

    // --- Email Constraints ---
    // Basic format: name@domain.com, specifically required: @gmail.com
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!emailRegex.test(email)) {
        document.getElementById('emailError').textContent = 'Email must be a valid @gmail.com address.';
        isValid = false;
    } else {
        document.getElementById('emailError').textContent = '';
    }

    // --- Password Constraints ---
    // Minimum 8 characters (handled by HTML minlength)
    // At least 1 uppercase letter, 1 number, 1 special character (@$!%*?& is common list)
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
        document.getElementById('passwordError').textContent = 'Must include 1 Uppercase, 1 Number, and 1 Symbol (@$!%*?&).';
        isValid = false;
    } else {
        document.getElementById('passwordError').textContent = '';
    }

    return isValid;
}

document.addEventListener("DOMContentLoaded", () => {
    const heroSlides = document.querySelectorAll(".hero-slide");
    
    // Initialize the first slide and start auto-sliding when the DOM is loaded
    if (heroSlides.length > 0) {
        displaySlide(currentHeroSlideIndex); // Show the first slide
        startAutoSlide(); // Start the automatic slideshow
    }
});
// Function to render the movie cards in the 'My List' section
// Function to render the movie cards in the 'My List' section
function renderWatchlist() {
    const watchlistContainer = document.getElementById('watchlist-scroll');
    if (!watchlistContainer) return;
    
    // Clear the current list contents
    watchlistContainer.innerHTML = '';

    if (watchlist.length === 0) {
        // Display a placeholder if the list is empty
        watchlistContainer.innerHTML = '<div class="genre-placeholder" style="min-width: 100%; height: 320px; text-align: center; justify-content: center; padding: 20px;">Your Watchlist is empty. Add some movies!</div>';
        return;
    }

    // Loop through the stored movies and create the card HTML (using a simplified structure)
    watchlist.forEach(movie => {
        const movieCardHtml = `
            <div class="movie-card" data-title="${movie.title}">
                <div class="movie-badge">ADDED</div>
                <div class="poster-container">
                    <img src="${movie.posterUrl}" alt="${movie.title} Poster">
                </div>
                <div class="movie-title">${movie.title}</div>
                <div class="movie-options">
                    <button class="option-btn watchlist-remove-btn" data-movie-title="${movie.title}">
                        <i class="fas fa-minus"></i>
                        <span>Remove</span>
                    </button>
                </div>
            </div>
        `;
        watchlistContainer.innerHTML += movieCardHtml;
    });
    
    // After rendering, re-attach the remove button listeners
    attachWatchlistRemoveListeners();
}

// --- 1. GLOBAL MOVIE DATA COLLECTION ---

// We need a list of ALL movies on the page for searching.
// This function must run after the DOM is loaded.
let allSearchableMovies = [];

function collectAllMoviesForSearch() {
    allSearchableMovies = []; // Reset the list
    
    // Select all movie cards in all sections (assuming they exist below the hero)
    document.querySelectorAll('.movie-section .movie-card').forEach(card => {
        const titleElement = card.querySelector('.movie-title');
        const sectionElement = card.closest('.movie-section');
        
        if (titleElement && sectionElement) {
            allSearchableMovies.push({
                title: titleElement.textContent.trim(),
                id: sectionElement.id, // e.g., 'action', 'adventure'
                element: card // Keep a reference to the card for future use
            });
        }
    });

    // Also collect movies from the Hero Slider (using plot target IDs as anchors)
    document.querySelectorAll('.hero-slide').forEach(slide => {
        const titleElement = slide.querySelector('.hero-title');
        const plotButton = slide.querySelector('.hero-plot-btn');
        
        if (titleElement && plotButton) {
            const plotTargetId = plotButton.getAttribute('data-target').substring(1); // e.g., 'plot-conjuring'
            allSearchableMovies.push({
                title: titleElement.textContent.trim(),
                id: plotTargetId, // Use plot ID as a unique identifier for hero slides
                element: slide
            });
        }
    });
    
    // console.log("Total searchable movies:", allSearchableMovies.length); // For debugging
}


// --- 2. SEARCH BAR TOGGLE AND FILTERING ---

const searchToggleBtn = document.getElementById('searchToggleBtn');
const searchInput = document.getElementById('searchInput');
const searchResultsContainer = document.getElementById('searchResults');

let searchTimeout;
const SEARCH_DELAY = 300; // Delay search filtering to reduce function calls

if (searchToggleBtn && searchInput) {
    // A. Toggle Search Bar Visibility
    searchToggleBtn.addEventListener('click', () => {
        searchInput.classList.toggle('active');
        if (searchInput.classList.contains('active')) {
            searchInput.focus();
            // Show results dropdown only if there's text
            if (searchInput.value.length > 0) {
                searchResultsContainer.style.display = 'block';
            }
        } else {
            // Clear input and hide results when closing
            searchInput.value = '';
            searchResultsContainer.style.display = 'none';
        }
    });

    // B. Handle Search Filtering (Debounced input)
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(filterAndDisplayResults, SEARCH_DELAY);
    });

    // C. Function to filter and render results
    function filterAndDisplayResults() {
        const query = searchInput.value.trim().toLowerCase();
        searchResultsContainer.innerHTML = '';

        if (query.length === 0) {
            searchResultsContainer.style.display = 'none';
            return;
        }

        const filtered = allSearchableMovies.filter(movie => 
            movie.title.toLowerCase().includes(query)
        );

        if (filtered.length > 0) {
            filtered.forEach(movie => {
                const item = document.createElement('a');
                item.href = `#${movie.id}`; // The anchor link
                item.className = 'search-result-item';
                item.textContent = movie.title;
                
                // Add click handler for navigation
                // New (Message Display Only) Logic
// In the filterAndDisplayResults function, inside the filtered.forEach(movie => { ... } loop:

// Add click handler for navigation (MODIFIED to only show message)
item.addEventListener('click', (e) => {
    // Stop the default anchor jump
    e.preventDefault(); 
    
    // --- NEW BEHAVIOR: ONLY DISPLAY MESSAGE ---
    let sectionName = movie.id;

    // Check if it's a Hero Slide and clean up the section name
    if (sectionName.startsWith('plot-')) {
        // Hero slides are identified by their plot ID, which we map to "Hero Banner"
        sectionName = 'Hero Banner';
    } else {
        // Capitalize the section name for display (e.g., 'action' -> 'Action')
        sectionName = sectionName.charAt(0).toUpperCase() + sectionName.slice(1);
    }

    // Display the message
    showNotification(`"${movie.title}" is present in the ${sectionName} section.`);

    // Clean up search UI
    searchInput.value = '';
    searchInput.classList.remove('active');
    searchResultsContainer.style.display = 'none';
});

searchResultsContainer.appendChild(item); // Keep this line
                
                
            });
            searchResultsContainer.style.display = 'block';
        } else {
            const noResults = document.createElement('span');
            noResults.className = 'search-result-item';
            noResults.textContent = 'No results found.';
            searchResultsContainer.appendChild(noResults);
            searchResultsContainer.style.display = 'block';
        }
    }
}
// --- 4. Final Initialization: Run on DOMContentLoaded ---
document.addEventListener("DOMContentLoaded", () => {
    // ... all your existing DOMContentLoaded code ...
    
    // ADD THIS LINE: Collect movie data after the DOM is fully loaded
    collectAllMoviesForSearch(); 
    
    // ... rest of your initialization code ...
});

// Function to attach remove button listeners and handle removal logic
function attachWatchlistRemoveListeners() {
    document.querySelectorAll('.watchlist-remove-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent card hover effects if necessary
            // Get the title from the new data attribute on the button
            const titleToRemove = button.getAttribute('data-movie-title');

            if (!titleToRemove) return;

            // 1. Find the index of the movie in the global watchlist array
            const indexToRemove = watchlist.findIndex(movie => movie.title === titleToRemove);

            if (indexToRemove !== -1) {
                // 2. Remove the movie from the array
                watchlist.splice(indexToRemove, 1);
                
                // 3. Show confirmation message
                showNotification(`Removed "${titleToRemove}" from Watchlist.`);
                
                // 4. Re-render the watchlist on the screen
                renderWatchlist(); 
            }
        });
    });
}