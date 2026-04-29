document.addEventListener('DOMContentLoaded', () => {
    const artworkGrid = document.getElementById('artwork-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const modal = document.getElementById('artwork-modal');
    const closeModal = document.querySelector('.close-modal');
    const navbar = document.querySelector('.navbar');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelector('.nav-links');
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    const heroBg = document.querySelector('.hero-bg-parallax');

    let artworks = [];
    let currentArtIndex = 0;
    let filteredArtworks = [];

    // Performance Optimized Mouse Movement
    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function updateCursor() {
        // Smooth interpolation for cursor
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        
        // Slightly slower interpolation for follower
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;

        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
        follower.style.transform = `translate3d(${followerX - 10}px, ${followerY - 10}px, 0)`;

        // Parallax Hero Optimization
        if (heroBg) {
            const px = (window.innerWidth / 2 - mouseX) / 60;
            const py = (window.innerHeight / 2 - mouseY) / 60;
            heroBg.style.transform = `translate3d(${px}px, ${py}px, 0)`;
        }

        requestAnimationFrame(updateCursor);
    }

    requestAnimationFrame(updateCursor);

    const addHoverEffect = (elements) => {
        elements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.style.width = '20px';
                cursor.style.height = '20px';
                follower.style.width = '50px';
                follower.style.height = '50px';
                follower.style.backgroundColor = 'rgba(200, 169, 106, 0.1)';
            });
            el.addEventListener('mouseleave', () => {
                cursor.style.width = '10px';
                cursor.style.height = '10px';
                follower.style.width = '30px';
                follower.style.height = '30px';
                follower.style.backgroundColor = 'transparent';
            });
        });
    };

    addHoverEffect(document.querySelectorAll('a, button, .filter-btn'));

    // Page Loader Removal
    window.addEventListener('load', () => {
        const loader = document.querySelector('.page-loader');
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                document.body.classList.remove('loading');
            }, 800);
        }, 1000);
    });

    // Mobile Menu Toggle
    mobileMenu.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenu.classList.remove('active');
        });
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.05,
        rootMargin: '0px 0px 300px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Fetch artworks data
    fetch('data/artworks.json')
        .then(response => response.json())
        .then(data => {
            artworks = data;
            renderArtworks('All');
        })
        .catch(err => {
            console.error('Error loading artworks:', err);
            artworkGrid.innerHTML = '<p class="error-msg">Failed to load gallery. Please try again later.</p>';
        });

    // Filter logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderArtworks(btn.getAttribute('data-filter'));
        });
    });

    // Render artworks
    function renderArtworks(filter) {
        artworkGrid.style.opacity = '0';
        
        setTimeout(() => {
            artworkGrid.innerHTML = '';
            filteredArtworks = filter === 'All' ? artworks : artworks.filter(a => a.category === filter);

            filteredArtworks.forEach((art, index) => {
                const card = document.createElement('div');
                card.className = 'artwork-card';
                card.style.transitionDelay = `${(index % 6) * 0.05}s`;
                
                card.innerHTML = `
                    <img src="${art.image}" alt="${art.title}" loading="lazy">
                    <div class="artwork-info">
                        <h3>${art.title}</h3>
                        <p>${art.category}</p>
                    </div>
                `;
                
                card.addEventListener('click', () => openArtworkModal(index));
                artworkGrid.appendChild(card);
                observer.observe(card);
            });

            addHoverEffect(document.querySelectorAll('.artwork-card'));
            artworkGrid.style.opacity = '1';
        }, 300);
    }

    // Filter logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderArtworks(btn.getAttribute('data-filter'));
        });
    });

    // Modal logic
    function openArtworkModal(index) {
        currentArtIndex = index;
        const art = filteredArtworks[currentArtIndex];
        
        const modalImg = document.getElementById('modal-img');
        const modalTitle = document.getElementById('modal-title');
        const modalCategory = document.getElementById('modal-category');
        const modalDesc = document.getElementById('modal-desc');
        const modalStatus = document.getElementById('modal-status');

        modalImg.src = art.image;
        modalTitle.textContent = art.title;
        modalCategory.textContent = art.category;
        modalDesc.textContent = art.description;
        
        if (art.forSale || art.isPersonalized) {
            modalStatus.innerHTML = `
                <div class="modal-status-box">
                    <strong>Status:</strong> ${art.forSale ? 'Available for Sale' : 'Custom Commission'}
                    ${art.price ? `<div class="modal-price">${art.price}</div>` : ''}
                </div>
            `;
        } else {
            modalStatus.innerHTML = '';
        }

        modal.classList.add('active');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    document.getElementById('modal-prev').addEventListener('click', () => {
        currentArtIndex = (currentArtIndex - 1 + filteredArtworks.length) % filteredArtworks.length;
        openArtworkModal(currentArtIndex);
    });

    document.getElementById('modal-next').addEventListener('click', () => {
        currentArtIndex = (currentArtIndex + 1) % filteredArtworks.length;
        openArtworkModal(currentArtIndex);
    });

    function closeArtworkModal() {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 400);
        document.body.style.overflow = 'auto';
    }

    closeModal.addEventListener('click', closeArtworkModal);

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeArtworkModal();
        }
    });

    // Navbar and Back to Top scroll effects
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    backToTop.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Smooth scroll for all hash links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
