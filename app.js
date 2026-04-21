/* ============================================
   VAULTSKINS — PREMIUM JAVASCRIPT
   Three.js 3D + GSAP ScrollTrigger + Interactions
   ============================================ */

(function () {
    'use strict';

    // ─── LOADER ──────────────────────────────────
    window.addEventListener('load', () => {
        setTimeout(() => {
            document.getElementById('loader').classList.add('loaded');
        }, 2200);
    });

    // ─── CURSOR GLOW ─────────────────────────────
    const cursorGlow = document.getElementById('cursor-glow');
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    function updateCursor() {
        cursorGlow.style.left = mouseX + 'px';
        cursorGlow.style.top = mouseY + 'px';
        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // ─── NAVBAR ──────────────────────────────────
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('nav-hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    });

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('open');
        document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // ─── SMOOTH SCROLL ──────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ─── FILTER CHIPS ───────────────────────────
    const filterChips = document.querySelectorAll('.filter-chip');
    const listings = document.querySelectorAll('.listing-card');

    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('filter-chip--active'));
            chip.classList.add('filter-chip--active');

            const filter = chip.dataset.filter;
            listings.forEach(card => {
                if (filter === 'all') {
                    card.style.display = '';
                    card.style.opacity = '1';
                    card.style.transform = '';
                } else {
                    const cats = card.dataset.category || '';
                    if (cats.includes(filter)) {
                        card.style.display = '';
                        card.style.opacity = '1';
                        card.style.transform = '';
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.95)';
                        setTimeout(() => { card.style.display = 'none'; }, 400);
                    }
                }
            });
        });
    });

    // ═══════════════════════════════════════════════
    // THREE.JS — 3D VAULT ORB
    // ═══════════════════════════════════════════════
    const canvas = document.getElementById('three-canvas');
    let scene, camera, renderer, orb, wireframe, particles, pointLight;
    let scrollProgress = 0;
    let orbTargetX = 0, orbTargetY = 0, orbCurrentX = 0, orbCurrentY = 0;

    function initThree() {
        scene = new THREE.Scene();

        // Camera
        camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 5;

        // Renderer
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x331111, 0.5);
        scene.add(ambientLight);

        pointLight = new THREE.PointLight(0xff1744, 2.5, 15);
        pointLight.position.set(2, 2, 3);
        scene.add(pointLight);

        const pointLight2 = new THREE.PointLight(0x4400ff, 1.2, 10);
        pointLight2.position.set(-3, -1, 2);
        scene.add(pointLight2);

        const pointLight3 = new THREE.PointLight(0xff6600, 0.8, 10);
        pointLight3.position.set(0, 3, -2);
        scene.add(pointLight3);

        // Main Orb — Icosahedron with metallic material
        const orbGeo = new THREE.IcosahedronGeometry(1.2, 1);
        const orbMat = new THREE.MeshPhysicalMaterial({
            color: 0x220000,
            metalness: 0.95,
            roughness: 0.15,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            reflectivity: 1,
            envMapIntensity: 1,
            transparent: true,
            opacity: 0.85
        });
        orb = new THREE.Mesh(orbGeo, orbMat);
        scene.add(orb);

        // Wireframe overlay
        const wireGeo = new THREE.IcosahedronGeometry(1.25, 2);
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0xff1744,
            wireframe: true,
            transparent: true,
            opacity: 0.12
        });
        wireframe = new THREE.Mesh(wireGeo, wireMat);
        scene.add(wireframe);

        // Inner glow sphere
        const glowGeo = new THREE.SphereGeometry(0.6, 16, 16);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0xff1744,
            transparent: true,
            opacity: 0.08
        });
        const glowMesh = new THREE.Mesh(glowGeo, glowMat);
        orb.add(glowMesh);

        // Particles around orb
        const pCount = 600;
        const pGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(pCount * 3);
        const pSizes = new Float32Array(pCount);

        for (let i = 0; i < pCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 1.8 + Math.random() * 2.5;
            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = r * Math.cos(phi);
            pSizes[i] = Math.random() * 2 + 0.5;
        }

        pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));

        const pMat = new THREE.PointsMaterial({
            color: 0xff1744,
            size: 0.015,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        particles = new THREE.Points(pGeo, pMat);
        scene.add(particles);

        // Outer ring
        const ringGeo = new THREE.TorusGeometry(2, 0.008, 8, 100);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xff1744,
            transparent: true,
            opacity: 0.15
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2.5;
        orb.add(ring);

        const ring2Geo = new THREE.TorusGeometry(2.3, 0.005, 8, 100);
        const ring2 = new THREE.Mesh(ring2Geo, ringMat.clone());
        ring2.material.opacity = 0.08;
        ring2.rotation.x = Math.PI / 3;
        ring2.rotation.y = Math.PI / 4;
        orb.add(ring2);

        // Handle resize
        window.addEventListener('resize', onWindowResize);
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // Scroll-linked orb movement path
    function getOrbPosition(progress) {
        // Define keyframes for the orb position across the page
        const keyframes = [
            { p: 0.00, x: 0,    y: 0,    z: 5,   scale: 1,    opacity: 0.9 },  // Hero center
            { p: 0.08, x: 0,    y: 0,    z: 5,   scale: 1,    opacity: 0.9 },  // Hero hold
            { p: 0.15, x: 2.5,  y: 0.5,  z: 5.5, scale: 0.7,  opacity: 0.6 },  // Move right for story
            { p: 0.25, x: 3,    y: -0.5, z: 6,   scale: 0.5,  opacity: 0.4 },  // Small, right side for services
            { p: 0.40, x: -2.5, y: 0.5,  z: 5.5, scale: 0.6,  opacity: 0.5 },  // Move left for marketplace
            { p: 0.55, x: -3,   y: -1,   z: 6,   scale: 0.4,  opacity: 0.3 },  // Smaller for showcase
            { p: 0.70, x: 2,    y: 0,    z: 5.5, scale: 0.5,  opacity: 0.4 },  // Move right for trust
            { p: 0.85, x: 0,    y: 1,    z: 5,   scale: 0.6,  opacity: 0.5 },  // Center-top for plans
            { p: 1.00, x: 0,    y: 0,    z: 5.5, scale: 0.8,  opacity: 0.7 },  // Center for CTA
        ];

        // Find surrounding keyframes
        let a = keyframes[0], b = keyframes[keyframes.length - 1];
        for (let i = 0; i < keyframes.length - 1; i++) {
            if (progress >= keyframes[i].p && progress <= keyframes[i + 1].p) {
                a = keyframes[i];
                b = keyframes[i + 1];
                break;
            }
        }

        const range = b.p - a.p;
        const t = range > 0 ? (progress - a.p) / range : 0;
        // Smooth easing
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

        return {
            x: a.x + (b.x - a.x) * ease,
            y: a.y + (b.y - a.y) * ease,
            z: a.z + (b.z - a.z) * ease,
            scale: a.scale + (b.scale - a.scale) * ease,
            opacity: a.opacity + (b.opacity - a.opacity) * ease
        };
    }

    let time = 0;
    function animate() {
        requestAnimationFrame(animate);
        time += 0.005;

        // Scroll progress
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress = docHeight > 0 ? window.scrollY / docHeight : 0;

        // Get orb target from scroll
        const orbPos = getOrbPosition(scrollProgress);

        // Smooth lerp
        orbTargetX = orbPos.x;
        orbTargetY = orbPos.y;
        orbCurrentX += (orbTargetX - orbCurrentX) * 0.04;
        orbCurrentY += (orbTargetY - orbCurrentY) * 0.04;

        // Update orb position
        if (orb) {
            orb.position.x = orbCurrentX + Math.sin(time) * 0.15;
            orb.position.y = orbCurrentY + Math.cos(time * 0.7) * 0.1;

            // Rotation
            orb.rotation.x = time * 0.3 + scrollProgress * Math.PI;
            orb.rotation.y = time * 0.2 + scrollProgress * Math.PI * 0.5;

            // Scale
            const targetScale = orbPos.scale;
            orb.scale.setScalar(orb.scale.x + (targetScale - orb.scale.x) * 0.04);

            // Opacity
            orb.material.opacity = orb.material.opacity + (orbPos.opacity - orb.material.opacity) * 0.04;
        }

        // Wireframe counter-rotation
        if (wireframe) {
            wireframe.position.copy(orb.position);
            wireframe.rotation.x = -time * 0.15;
            wireframe.rotation.y = time * 0.1;
            wireframe.scale.copy(orb.scale);
        }

        // Particles
        if (particles) {
            particles.rotation.y = time * 0.05;
            particles.rotation.x = time * 0.03;
            particles.position.x = orbCurrentX;
            particles.position.y = orbCurrentY;
        }

        // Point light follows orb
        if (pointLight) {
            pointLight.position.x = orbCurrentX + 2;
            pointLight.position.y = orbCurrentY + 2;
            pointLight.intensity = 2 + Math.sin(time * 2) * 0.5;
        }

        // Camera distance
        camera.position.z = 5 + (orbPos.z - 5) * 0.5;

        renderer.render(scene, camera);
    }

    // Initialize Three.js
    try {
        initThree();
        animate();
    } catch (e) {
        console.warn('Three.js initialization failed:', e);
        canvas.style.display = 'none';
    }

    // ═══════════════════════════════════════════════
    // GSAP SCROLL ANIMATIONS
    // ═══════════════════════════════════════════════

    function initGSAP() {
        gsap.registerPlugin(ScrollTrigger);

        // ── Fade-up animations for all [data-animate] elements
        document.querySelectorAll('[data-animate="fade-up"]').forEach(el => {
            const delay = parseFloat(el.dataset.delay || 0);
            gsap.fromTo(el,
                { opacity: 0, y: 40 },
                {
                    opacity: 1, y: 0,
                    duration: 0.9,
                    delay: delay,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 88%',
                        once: true
                    }
                }
            );
        });

        // ── Story text reveal
        const storySection = document.getElementById('story');
        const storyWords = document.querySelectorAll('.story-word');

        if (storySection && storyWords.length) {
            ScrollTrigger.create({
                trigger: storySection,
                start: 'top top',
                end: 'bottom bottom',
                onUpdate: (self) => {
                    const progress = self.progress;
                    const total = storyWords.length;
                    const wordsToReveal = Math.floor(progress * total * 1.2);
                    storyWords.forEach((word, i) => {
                        word.classList.toggle('revealed', i < wordsToReveal);
                    });
                }
            });
        }

        // ── Horizontal showcase scroll
        const showcaseTrack = document.getElementById('showcase-track');
        const showcaseSection = document.querySelector('.showcase-section');

        if (showcaseTrack && showcaseSection) {
            const cards = showcaseTrack.querySelectorAll('.showcase-card');
            const totalWidth = cards.length * (380 + 28) - 28;
            const viewportWidth = window.innerWidth;
            const scrollDistance = Math.max(0, totalWidth - viewportWidth + 80);

            gsap.to(showcaseTrack, {
                x: -scrollDistance,
                ease: 'none',
                scrollTrigger: {
                    trigger: showcaseSection,
                    start: 'top top',
                    end: `+=${scrollDistance * 1.5}`,
                    pin: '.showcase-sticky',
                    scrub: 1,
                    anticipatePin: 1
                }
            });
        }

        // ── Service cards stagger
        gsap.utils.toArray('.service-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 50, rotateX: 5 },
                {
                    opacity: 1, y: 0, rotateX: 0,
                    duration: 0.8,
                    delay: i * 0.08,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 90%',
                        once: true
                    }
                }
            );
        });

        // ── Listing cards stagger
        gsap.utils.toArray('.listing-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 60, scale: 0.96 },
                {
                    opacity: 1, y: 0, scale: 1,
                    duration: 0.8,
                    delay: i * 0.06,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 90%',
                        once: true
                    }
                }
            );
        });

        // ── Testimonial cards
        gsap.utils.toArray('.testimonial-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 40 },
                {
                    opacity: 1, y: 0,
                    duration: 0.8,
                    delay: i * 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 88%',
                        once: true
                    }
                }
            );
        });

        // ── Plan cards
        gsap.utils.toArray('.plan-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 50, scale: 0.95 },
                {
                    opacity: 1, y: 0, scale: i === 1 ? 1.05 : 1,
                    duration: 0.8,
                    delay: i * 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 88%',
                        once: true
                    }
                }
            );
        });

        // ── Parallax effects on section backgrounds
        gsap.utils.toArray('.services-section, .trust-section').forEach(section => {
            gsap.fromTo(section.querySelector('::before') || section,
                { backgroundPosition: '50% 0%' },
                {
                    backgroundPosition: '50% 100%',
                    ease: 'none',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true
                    }
                }
            );
        });

        // ── Hero content parallax on scroll
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            gsap.to(heroContent, {
                y: -80,
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: '60% top',
                    scrub: true
                }
            });
        }

        // ── Ticker speed change on scroll
        const tickerContent = document.getElementById('ticker');
        if (tickerContent) {
            gsap.to(tickerContent, {
                animationDuration: '15s',
                scrollTrigger: {
                    trigger: '.ticker-section',
                    start: 'top center',
                    end: 'bottom center',
                    scrub: true,
                    onUpdate: (self) => {
                        const speed = 30 - self.progress * 15;
                        tickerContent.style.animationDuration = speed + 's';
                    }
                }
            });
        }

        // ── CTA section zoom entrance
        const ctaContent = document.querySelector('.cta-content');
        if (ctaContent) {
            gsap.fromTo(ctaContent,
                { scale: 0.85, opacity: 0 },
                {
                    scale: 1, opacity: 1,
                    duration: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.cta-section',
                        start: 'top 75%',
                        once: true
                    }
                }
            );
        }

        // ── Showcase cards entrance
        gsap.utils.toArray('.showcase-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, scale: 0.9, rotateY: 10 },
                {
                    opacity: 1, scale: 1, rotateY: 0,
                    duration: 0.8,
                    delay: i * 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.showcase-section',
                        start: 'top 80%',
                        once: true
                    }
                }
            );
        });
    }

    // Initialize GSAP after a short delay
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        // Wait for DOM to be fully ready
        setTimeout(initGSAP, 300);
    }

    // ═══════════════════════════════════════════════
    // HERO PARTICLES (CSS-based background particles)
    // ═══════════════════════════════════════════════
    function createHeroParticles() {
        const container = document.getElementById('hero-particles');
        if (!container) return;

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 3 + 1}px;
                height: ${Math.random() * 3 + 1}px;
                background: rgba(220, 38, 38, ${Math.random() * 0.4 + 0.1});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: particleFloat ${Math.random() * 8 + 6}s ease-in-out infinite;
                animation-delay: ${Math.random() * 5}s;
                pointer-events: none;
            `;
            container.appendChild(particle);
        }

        // Add particle float animation dynamically
        const style = document.createElement('style');
        style.textContent = `
            @keyframes particleFloat {
                0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
                25% { transform: translate(${Math.random() * 40 - 20}px, ${Math.random() * -40}px) scale(1.5); opacity: 0.8; }
                50% { transform: translate(${Math.random() * 60 - 30}px, ${Math.random() * -60}px) scale(1); opacity: 0.5; }
                75% { transform: translate(${Math.random() * 30 - 15}px, ${Math.random() * -20}px) scale(1.3); opacity: 0.6; }
            }
        `;
        document.head.appendChild(style);
    }
    createHeroParticles();

    // ═══════════════════════════════════════════════
    // HOVER DEPTH INTERACTIONS
    // ═══════════════════════════════════════════════
    function initHoverDepth() {
        const cards = document.querySelectorAll('.listing-card, .service-card, .showcase-card, .plan-card, .testimonial-card');

        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = (y - centerY) / centerY * -3;
                const rotateY = (x - centerX) / centerX * 3;

                card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }
    initHoverDepth();

    // ═══════════════════════════════════════════════
    // RENTAL COUNTDOWN TIMER
    // ═══════════════════════════════════════════════
    function initCountdowns() {
        const countdowns = document.querySelectorAll('.rental-countdown');
        countdowns.forEach(cd => {
            let hours = parseInt(cd.dataset.hours) || 0;
            let minutes = parseInt(cd.dataset.minutes) || 0;

            const hEl = cd.querySelector('.countdown-num');
            const mEl = cd.querySelectorAll('.countdown-num')[1];

            setInterval(() => {
                minutes--;
                if (minutes < 0) {
                    minutes = 59;
                    hours--;
                }
                if (hours < 0) {
                    hours = 0;
                    minutes = 0;
                }
                if (hEl) hEl.textContent = String(hours).padStart(2, '0');
                if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
            }, 60000); // Update every minute
        });
    }
    initCountdowns();

    // ═══════════════════════════════════════════════
    // LISTING CARD HOVER GLOW EFFECT
    // ═══════════════════════════════════════════════
    document.querySelectorAll('.listing-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--glow-x', `${x}px`);
            card.style.setProperty('--glow-y', `${y}px`);
            card.style.background = `radial-gradient(300px circle at ${x}px ${y}px, rgba(220, 38, 38, 0.06), transparent 70%), rgba(255,255,255,0.03)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.background = '';
        });
    });

    // ═══════════════════════════════════════════════
    // NAVBAR ACTIVE LINK TRACKING
    // ═══════════════════════════════════════════════
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveLink() {
        const scrollPos = window.scrollY + 200;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.id;

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.style.color = '';
                    if (link.getAttribute('href') === `#${id}`) {
                        link.style.color = 'var(--red-light)';
                    }
                });
            }
        });
    }
    window.addEventListener('scroll', updateActiveLink);

    // ═══════════════════════════════════════════════
    // PERFORMANCE — Reduced motion preference
    // ═══════════════════════════════════════════════
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('[data-animate]').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });
        const ticker = document.getElementById('ticker');
        if (ticker) ticker.style.animationPlayState = 'paused';
    }

    // ═══════════════════════════════════════════════
    // FAQ ACCORDION
    // ═══════════════════════════════════════════════
    document.querySelectorAll('.faq-q').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const isOpen = item.classList.contains('open');
            // Close all
            document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
            // Toggle current
            if (!isOpen) item.classList.add('open');
        });
    });

    // ═══════════════════════════════════════════════
    // BACK TO TOP
    // ═══════════════════════════════════════════════
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            backToTopBtn.classList.toggle('visible', window.scrollY > 400);
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ═══════════════════════════════════════════════
    // MARKETPLACE SEARCH + COUNT
    // ═══════════════════════════════════════════════
    const searchInput = document.getElementById('market-search');
    const countEl = document.getElementById('market-count');
    const allListings = document.querySelectorAll('.listing-card');

    function updateCount() {
        const visible = [...allListings].filter(c => c.style.display !== 'none').length;
        if (countEl) countEl.textContent = `${visible} listing${visible !== 1 ? 's' : ''} shown`;
    }
    updateCount();

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const q = searchInput.value.toLowerCase().trim();
            allListings.forEach(card => {
                const name = card.querySelector('.listing-name')?.textContent.toLowerCase() || '';
                const rank = card.querySelector('.listing-rank-badge')?.textContent.toLowerCase() || '';
                const match = !q || name.includes(q) || rank.includes(q);
                card.style.display = match ? '' : 'none';
                card.style.opacity = match ? '1' : '0';
            });
            updateCount();
        });
    }

    // Patch filter chips to also update count
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => { setTimeout(updateCount, 450); });
    });

    // ═══════════════════════════════════════════════
    // THEME TOGGLE (Light / Dark)
    // ═══════════════════════════════════════════════
    const themeToggle = document.getElementById('theme-toggle');
    const moonIcon = document.getElementById('theme-icon-moon');
    const sunIcon  = document.getElementById('theme-icon-sun');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isLight = document.body.classList.toggle('light-mode');
            moonIcon.style.display = isLight ? 'none' : '';
            sunIcon.style.display  = isLight ? '' : 'none';
            localStorage.setItem('vs-theme', isLight ? 'light' : 'dark');
        });
        // Restore preference
        if (localStorage.getItem('vs-theme') === 'light') {
            document.body.classList.add('light-mode');
            moonIcon.style.display = 'none';
            sunIcon.style.display  = '';
        }
    }

    // ═══════════════════════════════════════════════
    // CUSTOMIZER PANEL
    // ═══════════════════════════════════════════════
    const custTrigger = document.getElementById('customizer-trigger');
    const custClose   = document.getElementById('customizer-close');
    const custPanel   = document.getElementById('customizer-panel');
    const custOverlay = document.getElementById('customizer-overlay');

    function openCustomizer() {
        custPanel.classList.add('open');
        custOverlay.classList.add('open');
    }
    function closeCustomizer() {
        custPanel.classList.remove('open');
        custOverlay.classList.remove('open');
    }
    if (custTrigger) custTrigger.addEventListener('click', openCustomizer);
    if (custClose)   custClose.addEventListener('click', closeCustomizer);
    if (custOverlay) custOverlay.addEventListener('click', closeCustomizer);

    // Helper to set CSS var on :root
    function setCSSVar(name, value) {
        document.documentElement.style.setProperty(name, value);
    }

    // ── Accent Color
    const custColors = document.querySelectorAll('.cust-color');
    custColors.forEach(btn => {
        btn.addEventListener('click', () => {
            custColors.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const c = btn.dataset.color;
            const g = btn.dataset.glow || 'rgba(220,38,38,0.3)';
            applyAccent(c, g);
            document.getElementById('cust-custom-color').value = c;
        });
    });

    const customColorPicker = document.getElementById('cust-custom-color');
    if (customColorPicker) {
        customColorPicker.addEventListener('input', () => {
            custColors.forEach(b => b.classList.remove('active'));
            applyAccent(customColorPicker.value, 'rgba(128,128,128,0.3)');
        });
    }

    function hexToRgb(hex) {
        const r = parseInt(hex.slice(1,3),16);
        const g = parseInt(hex.slice(3,5),16);
        const b = parseInt(hex.slice(5,7),16);
        return { r, g, b };
    }

    function applyAccent(hex, glow) {
        const { r, g, b } = hexToRgb(hex);
        // Derive lighter/darker/neon
        setCSSVar('--red-primary', hex);
        setCSSVar('--red-light',   hex);
        setCSSVar('--red-dark',    `rgb(${Math.max(0,r-60)},${Math.max(0,g-60)},${Math.max(0,b-60)})`);
        setCSSVar('--red-glow',    hex);
        setCSSVar('--red-neon',    `rgba(${r},${g},${b},0.6)`);
        setCSSVar('--red-subtle',  `rgba(${r},${g},${b},0.12)`);
        setCSSVar('--border-accent', `rgba(${r},${g},${b},0.3)`);
        setCSSVar('--glow-sm',     `0 0 20px rgba(${r},${g},${b},0.2)`);
        setCSSVar('--glow-md',     `0 0 40px rgba(${r},${g},${b},0.25)`);
        setCSSVar('--glow-lg',     `0 0 80px rgba(${r},${g},${b},0.3)`);
        // Update 3D orb color if available
        if (typeof pointLight !== 'undefined' && pointLight) {
            pointLight.color.setStyle(hex);
        }
    }

    // ── Background
    document.querySelectorAll('.cust-bg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cust-bg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            setCSSVar('--bg-primary',   btn.dataset.bg);
            setCSSVar('--bg-secondary', btn.dataset.bg2);
        });
    });

    // ── Font
    const googleFontMap = {
        "'Space Grotesk', sans-serif": 'Space+Grotesk:wght@400;500;600;700;800',
        "'Rajdhani', sans-serif": 'Rajdhani:wght@400;500;600;700'
    };
    document.querySelectorAll('.cust-font-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cust-font-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const font = btn.dataset.font;
            setCSSVar('--font-heading', font);
            // Lazy-load Google Font if needed
            const key = Object.keys(googleFontMap).find(k => font.includes(k.slice(1, k.indexOf("'", 1))));
            if (key && googleFontMap[key] && !document.querySelector(`link[href*="${googleFontMap[key]}"]`)) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = `https://fonts.googleapis.com/css2?family=${googleFontMap[key]}&display=swap`;
                document.head.appendChild(link);
            }
        });
    });

    // ── Blur
    const blurSlider = document.getElementById('cust-blur');
    if (blurSlider) {
        blurSlider.addEventListener('input', () => {
            const v = blurSlider.value;
            document.querySelectorAll('.navbar.scrolled, .mobile-menu, .listing-card, .plan-card, .testimonial-card').forEach(el => {
                el.style.backdropFilter = `blur(${v}px)`;
                el.style.webkitBackdropFilter = `blur(${v}px)`;
            });
        });
    }

    // ── Animation Speed
    const speedSlider = document.getElementById('cust-speed');
    if (speedSlider) {
        speedSlider.addEventListener('input', () => {
            const factor = speedSlider.value / 5; // 1 = normal
            const dur = (0.5 / factor).toFixed(2) + 's';
            const fast = (0.3 / factor).toFixed(2) + 's';
            const slow = (0.8 / factor).toFixed(2) + 's';
            setCSSVar('--duration', dur);
            setCSSVar('--duration-fast', fast);
            setCSSVar('--duration-slow', slow);
        });
    }

    // ── Orb opacity
    const orbSlider = document.getElementById('cust-orb');
    if (orbSlider) {
        orbSlider.addEventListener('input', () => {
            if (typeof orb !== 'undefined' && orb) {
                orb.material.opacity = parseFloat(orbSlider.value) / 100;
            }
        });
    }

    // ── Toggles
    document.getElementById('cust-cursor')?.addEventListener('change', e => {
        const glow = document.getElementById('cursor-glow');
        if (glow) glow.style.display = e.target.checked ? '' : 'none';
    });
    document.getElementById('cust-ticker')?.addEventListener('change', e => {
        const t = document.querySelector('.ticker-section');
        if (t) t.style.display = e.target.checked ? '' : 'none';
    });
    document.getElementById('cust-orb-toggle')?.addEventListener('change', e => {
        const canvas = document.getElementById('three-canvas');
        if (canvas) canvas.style.display = e.target.checked ? '' : 'none';
    });
    document.getElementById('cust-particles')?.addEventListener('change', e => {
        const p = document.getElementById('hero-particles');
        if (p) p.style.display = e.target.checked ? '' : 'none';
    });

    // ── Border Radius
    const radiusSlider = document.getElementById('cust-radius');
    if (radiusSlider) {
        radiusSlider.addEventListener('input', () => {
            const r = radiusSlider.value + 'px';
            document.querySelectorAll('.listing-card, .service-card, .plan-card, .testimonial-card').forEach(el => {
                el.style.borderRadius = r;
            });
        });
    }

    // ── Reset
    document.getElementById('cust-reset')?.addEventListener('click', () => {
        // Remove all inline CSS var overrides
        ['--red-primary','--red-light','--red-dark','--red-glow','--red-neon','--red-subtle',
         '--border-accent','--glow-sm','--glow-md','--glow-lg','--bg-primary','--bg-secondary',
         '--font-heading','--duration','--duration-fast','--duration-slow']
        .forEach(v => document.documentElement.style.removeProperty(v));
        // Reset active states
        document.querySelectorAll('.cust-color').forEach((b,i) => b.classList.toggle('active', i===0));
        document.querySelectorAll('.cust-bg-btn').forEach((b,i) => b.classList.toggle('active', i===0));
        document.querySelectorAll('.cust-font-btn').forEach((b,i) => b.classList.toggle('active', i===0));
        if (blurSlider) blurSlider.value = 20;
        if (speedSlider) speedSlider.value = 5;
        if (orbSlider) orbSlider.value = 85;
        if (radiusSlider) radiusSlider.value = 16;
        ['cust-cursor','cust-ticker','cust-orb-toggle','cust-particles'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = true;
            el?.dispatchEvent(new Event('change'));
        });
    });

    // ── Export CSS
    document.getElementById('cust-export')?.addEventListener('click', () => {
        const vars = ['--red-primary','--red-light','--red-dark','--red-glow','--red-neon',
                      '--red-subtle','--bg-primary','--bg-secondary','--font-heading',
                      '--duration','--duration-fast','--duration-slow'];
        const root = document.documentElement;
        let css = ':root {\n';
        vars.forEach(v => {
            const val = root.style.getPropertyValue(v) || getComputedStyle(root).getPropertyValue(v);
            if (val) css += `  ${v}: ${val.trim()};\n`;
        });
        css += '}';
        const blob = new Blob([css], { type: 'text/css' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'vaultskins-theme.css';
        a.click();
    });

    // ═══════════════════════════════════════════════
    // SERVICE CARD MODALS
    // ═══════════════════════════════════════════════
    const serviceData = {
        'Buy & Sell Accounts': {
            tag: 'MARKETPLACE', emoji: '🔐',
            title: 'Buy & Sell <em>Accounts</em>',
            desc: 'Verified premium Valorant accounts with rare skins, high ranks, and complete ownership transfer. Every account goes through multi-step verification before listing.',
            features: ['AES-encrypted credentials', 'Verified ownership transfer', 'Admin-approved listings', '24h buyer protection', 'Instant credential delivery', 'Rank + skin verification']
        },
        'Account Rentals': {
            tag: 'RENTALS', emoji: '🔑',
            title: 'Account <em>Rentals</em>',
            desc: 'Rent premium accounts by the hour, day, or week. Play on elite accounts without committing to a permanent purchase. Credential auto-rotation on expiry.',
            features: ['Hourly, daily & weekly plans', 'Auto-expiry & rotation', 'Radiant+ accounts available', 'Secure credential sharing', 'No permanent commitments', 'Live rental countdown']
        },
        'Rank Boosting': {
            tag: 'BOOSTING', emoji: '⚡',
            title: 'Rank <em>Boosting</em>',
            desc: 'Professional Immortal+ boosters to elevate your rank. From Iron to Radiant — guaranteed progression with daily milestone updates and VPN protection.',
            features: ['Immortal+ certified boosters', 'VPN region matching', 'Daily progress updates', 'Zero cheat guarantee', '48h turnaround (most ranks)', 'Offline mode available']
        },
        'Pro Coaching': {
            tag: 'COACHING', emoji: '🎯',
            title: 'Pro <em>Coaching</em>',
            desc: '1-on-1 sessions with Radiant-tier coaches. VOD reviews, aim training, strategic gameplay mastery, and custom improvement roadmaps tailored to your agent.',
            features: ['Radiant-certified coaches', 'Live 1-on-1 sessions', 'VOD reviews included', 'Session recordings (Drive)', 'Custom improvement plan', 'Agent-specific strategy']
        },
        'VP Top-Up': {
            tag: 'VP TOP-UP', emoji: '💎',
            title: 'VP <em>Top-Up</em>',
            desc: 'Instant Valorant Points at the best INR rates in India. All bundles available — delivered within minutes. 100% secure, zero risk of account issues.',
            features: ['Best INR market rates', 'Delivery in minutes', 'All bundle sizes available', '100% account-safe method', 'UPI & bank transfer', 'Bulk discount available']
        },
        'EMI Plans': {
            tag: 'EMI', emoji: '💳',
            title: 'EMI <em>Plans</em>',
            desc: 'Flexible installment options for premium accounts. Pay in easy monthly installments — zero hidden fees, zero interest for Premium members.',
            features: ['Zero interest (Premium)', 'Flexible 3/6/12-month plans', 'No credit card needed', 'UPI auto-pay support', 'Instant account handover', 'Premium member exclusive']
        }
    };

    const svcModalOverlay = document.getElementById('svc-modal-overlay');
    const svcModalContent = document.getElementById('svc-modal-content');
    const svcModalClose   = document.getElementById('svc-modal-close');

    function openServiceModal(name) {
        const d = serviceData[name];
        if (!d || !svcModalContent) return;

        const featsHTML = d.features.map(f => `
            <div class="svc-modal-feat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                ${f}
            </div>`).join('');

        svcModalContent.innerHTML = `
            <div class="svc-modal-inner">
                <div class="svc-modal-tag">${d.emoji} ${d.tag}</div>
                <h2 class="svc-modal-title">${d.title}</h2>
                <p class="svc-modal-desc">${d.desc}</p>
                <div class="svc-modal-features">${featsHTML}</div>
                <div class="svc-modal-actions">
                    <a href="https://wa.me/919999999999" target="_blank" class="btn btn--primary">WhatsApp Now</a>
                    <a href="#contact" class="btn btn--glass" onclick="closeServiceModal()">Learn More</a>
                </div>
            </div>`;

        svcModalOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeServiceModal() {
        svcModalOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }
    window.closeServiceModal = closeServiceModal;

    if (svcModalClose)   svcModalClose.addEventListener('click', closeServiceModal);
    if (svcModalOverlay) svcModalOverlay.addEventListener('click', e => { if (e.target === svcModalOverlay) closeServiceModal(); });

    // Attach to service cards
    document.querySelectorAll('.service-card').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            const name = card.querySelector('h3')?.textContent.trim();
            if (name) openServiceModal(name);
        });
    });

    // Escape key
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeServiceModal();
            closeCustomizer();
        }
    });

    // ═══════════════════════════════════════════════
    // SCROLL PROGRESS BAR
    // ═══════════════════════════════════════════════
    const progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const docH = document.documentElement.scrollHeight - window.innerHeight;
            const pct  = docH > 0 ? (window.scrollY / docH) * 100 : 0;
            progressBar.style.width = pct + '%';
        }, { passive: true });
    }

    // ═══════════════════════════════════════════════
    // ANIMATED NUMBER COUNTERS
    // ═══════════════════════════════════════════════
    function animateCounter(el) {
        const target  = parseInt(el.dataset.target)  || 0;
        const suffix  = el.dataset.suffix  || '';
        const divisor = parseInt(el.dataset.divisor) || 1;
        const decimal = parseInt(el.dataset.decimal) || 0;
        const duration = 2000;
        const startTime = performance.now();

        function update(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(ease * target);
            const display = divisor > 1
                ? decimal > 0
                    ? (current / divisor).toFixed(decimal)
                    : Math.floor(current / divisor)
                : current;
            el.textContent = display + suffix;
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.counted) {
                entry.target.dataset.counted = '1';
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

    // ═══════════════════════════════════════════════
    // SOCIAL PROOF TOASTS
    // ═══════════════════════════════════════════════
    const proofEvents = [
        { name: 'Arjun M.',   hue: 0,   msg: 'just purchased Shadow Sovereign Collection', icon: '🔐', timeAgo: '2 min ago' },
        { name: 'Priya S.',   hue: 220, msg: 'rented an Immortal 3 account for 24h', icon: '🔑', timeAgo: '5 min ago' },
        { name: 'Rahul K.',   hue: 140, msg: 'started Rank Boosting — Gold to Diamond', icon: '⚡', timeAgo: '8 min ago' },
        { name: 'Dev R.',     hue: 280, msg: 'bought Radiant Apex — Full Inventory', icon: '👑', timeAgo: '12 min ago' },
        { name: 'Ananya T.',  hue: 45,  msg: 'topped up 3650 VP at best rate', icon: '💎', timeAgo: '15 min ago' },
        { name: 'Karan V.',   hue: 180, msg: 'booked a Pro Coaching session', icon: '🎯', timeAgo: '18 min ago' },
        { name: 'Shreya B.',  hue: 340, msg: 'just purchased Crimson Elite Inventory', icon: '🔐', timeAgo: '21 min ago' },
        { name: 'Mihir P.',   hue: 60,  msg: 'upgraded to Elite membership plan', icon: '⭐', timeAgo: '24 min ago' },
    ];

    const toastContainer = document.getElementById('toast-container');
    let toastIdx = 0;

    function showProofToast() {
        if (!toastContainer) return;
        const ev = proofEvents[toastIdx % proofEvents.length];
        toastIdx++;

        const toast = document.createElement('div');
        toast.className = 'proof-toast';
        toast.innerHTML = `
            <div class="proof-toast-avatar" style="--ht-hue:${ev.hue}">${ev.name.charAt(0)}</div>
            <div class="proof-toast-body">
                <div class="proof-toast-msg"><strong>${ev.name}</strong> ${ev.msg}</div>
                <div class="proof-toast-time">🕐 ${ev.timeAgo}</div>
            </div>
            <span class="proof-toast-icon">${ev.icon}</span>`;

        toastContainer.appendChild(toast);

        // Remove after animation completes
        setTimeout(() => toast.remove(), 5200);
    }

    // Start showing toasts after 5s, then every 8s
    setTimeout(() => {
        showProofToast();
        setInterval(showProofToast, 8000);
    }, 5000);

    // ═══════════════════════════════════════════════
    // LISTING DETAIL MODAL
    // ═══════════════════════════════════════════════
    const listingModalOverlay = document.getElementById('listing-modal-overlay');
    const listingModalContent = document.getElementById('listing-modal-content');
    const listingModalClose   = document.getElementById('listing-modal-close');

    const listingData = [
        {
            name: 'Shadow Sovereign Collection', rank: 'Immortal 3',
            hue: 0, badge: 'PREMIUM', skins: 51, level: 247, rr: '680 RR', region: 'Asia',
            price: '₹12,499', orig: '₹18,999', rentPrice: '₹399/hr',
            skins_list: ['Reaver Vandal', 'Prime Phantom', 'Elderflame Operator', 'Sentinels of Light Knife', 'Ion Phantom', 'Glitchpop Vandal', 'Sovereign Classic', '+44 more'],
            rare: [0, 1, 2, 3],
            desc: 'A supremely curated Immortal 3 account featuring the full Reaver collection and rare Champions content. All 51 skins verified and ownership fully transferred on purchase.'
        },
        {
            name: 'Radiant Apex — Full Inventory', rank: 'Radiant',
            hue: 270, badge: 'HOT', skins: 93, level: 412, rr: '900+ RR', region: 'Asia',
            price: '₹24,999', orig: '₹35,000', rentPrice: '₹699/hr',
            skins_list: ['Champions Vandal', 'Ion Phantom', 'Glitchpop Classic', 'RGX Vandal', 'Prime Knife', 'Mystbloom Collection', 'Araxys Operator', '+86 more'],
            rare: [0, 1, 4, 5],
            desc: 'The ultimate Radiant account with 93 skins covering every major premium collection. Level 412, peak Radiant — the pinnacle of Valorant ownership.'
        },
        {
            name: 'Diamond Dominator Pack', rank: 'Diamond 3',
            hue: 200, badge: 'SOLD', skins: 27, level: 156, rr: '450 RR', region: 'Asia',
            price: '₹6,999', orig: null, rentPrice: null,
            skins_list: ['Prime 2.0 Vandal', 'Spectrum Sheriff', 'Recon Knife', '+24 more'],
            rare: [0, 2],
            desc: 'A clean Diamond 3 account with premium knife and a solid skin collection. Great entry-level premium pickup.'
        },
        {
            name: 'Ascendant Ace Bundle', rank: 'Ascendant 2',
            hue: 140, badge: 'RENTED', skins: 35, level: 289, rr: '280 RR', region: 'Asia',
            price: null, orig: null, rentPrice: '₹199/hr',
            skins_list: ['Oni Phantom', 'Sovereign Vandal', 'Sentinels Knife', '+32 more'],
            rare: [0, 2],
            desc: 'A solid Ascendant account currently available for rental only. Perfect for weekend sessions on a high-rank account.'
        },
        {
            name: 'Crimson Elite Inventory', rank: 'Immortal 1',
            hue: 340, badge: '40% OFF', skins: 66, level: 380, rr: '500 RR', region: 'Asia',
            price: '₹8,999', orig: '₹14,999', rentPrice: '₹299/hr',
            skins_list: ['Champions 2022 Vandal', 'Araxys Vandal', 'Chronovoid Phantom', 'Mystbloom Knife', 'Reaver Classic', '+61 more'],
            rare: [0, 1, 3],
            desc: 'A rare discounted Immortal 1 account with 66 verified skins including two Vandal ultra-tier skins. Currently 40% off — limited time only.'
        },
        {
            name: 'Starter Pro — Value Pick', rank: 'Platinum 3',
            hue: 30, badge: 'NEW', skins: 19, level: 92, rr: '180 RR', region: 'Asia',
            price: '₹2,499', orig: null, rentPrice: '₹99/hr',
            skins_list: ['Magepunk Vandal', 'BlastX Phantom', '+17 more'],
            rare: [],
            desc: 'Perfect starter account for players looking to get into the premium scene. Clean history, Platinum 3 peak, 19 skins.'
        },
    ];

    function openListingModal(idx) {
        const d = listingData[idx];
        if (!d || !listingModalContent) return;

        const isSold   = d.badge === 'SOLD';
        const isRented = d.badge === 'RENTED';

        const skinTagsHTML = d.skins_list.map((s, i) =>
            `<span class="lm-skin-tag${d.rare.includes(i) ? ' lm-skin-tag--rare' : ''}">${s}</span>`
        ).join('');

        const priceHTML = d.price
            ? `<div class="lm-price">${d.price}${d.orig ? ` <em>${d.orig}</em>` : ''}</div>${d.rentPrice ? `<div class="lm-price-rent">or ${d.rentPrice}</div>` : ''}`
            : d.rentPrice
                ? `<div class="lm-price">${d.rentPrice}</div><div class="lm-price-rent">Rental only</div>`
                : `<div class="lm-price" style="color:var(--text-tertiary)">Not Available</div>`;

        const actionsHTML = isSold
            ? `<button class="btn btn--glass" disabled style="opacity:0.4;cursor:not-allowed">Sold Out</button>`
            : isRented
                ? `<button class="btn btn--glass" disabled style="opacity:0.4;cursor:not-allowed">Currently Rented</button>`
                : `${d.rentPrice ? `<button class="btn btn--glass" onclick="openInquiryModal(${idx},'rent')">Rent</button>` : ''}
                   ${d.price ? `<button class="btn btn--primary" onclick="openInquiryModal(${idx},'buy')">Buy Now</button>` : ''}`;

        listingModalContent.innerHTML = `
            <div class="lm-header" style="--lm-hue:${d.hue}">
                <div class="lm-header-grid"></div>
                <div class="lm-header-glow"></div>
                <div class="lm-header-badges">
                    <span class="lm-badge">${d.badge}</span>
                    <span class="lm-badge">${d.rank}</span>
                </div>
            </div>
            <div class="lm-body">
                <h2 class="lm-title">${d.name}</h2>
                <p class="lm-subtitle">${d.desc}</p>
                <div class="lm-stats-row">
                    <div class="lm-stat"><div class="lm-stat-label">Peak Rank</div><div class="lm-stat-value">${d.rank}</div></div>
                    <div class="lm-stat"><div class="lm-stat-label">Skins</div><div class="lm-stat-value">${d.skins}</div></div>
                    <div class="lm-stat"><div class="lm-stat-label">Level</div><div class="lm-stat-value">${d.level}</div></div>
                    <div class="lm-stat"><div class="lm-stat-label">Region</div><div class="lm-stat-value">${d.region}</div></div>
                </div>
                <div class="lm-section-label">Skin Collection</div>
                <div class="lm-skin-tags">${skinTagsHTML}</div>
                <div class="lm-actions">
                    <div class="lm-price-block">${priceHTML}</div>
                    ${actionsHTML}
                </div>
            </div>`;

        listingModalOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeListingModal() {
        listingModalOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }
    window.closeListingModal = closeListingModal;

    if (listingModalClose) listingModalClose.addEventListener('click', closeListingModal);
    if (listingModalOverlay) listingModalOverlay.addEventListener('click', e => { if (e.target === listingModalOverlay) closeListingModal(); });

    // Attach listing cards to modal (by index)
    document.querySelectorAll('.listing-card').forEach((card, idx) => {
        card.addEventListener('click', (e) => {
            // Only open if not clicking buy/rent buttons
            if (!e.target.closest('.listing-btn')) {
                openListingModal(idx);
            }
        });
    });

    // Buy/Rent buttons on cards trigger inquiry
    document.querySelectorAll('.listing-btn--buy').forEach((btn, idx) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!btn.disabled) {
                const cardIdx = [...document.querySelectorAll('.listing-card')].indexOf(btn.closest('.listing-card'));
                openInquiryModal(cardIdx, 'buy');
            }
        });
    });
    document.querySelectorAll('.listing-btn--rent').forEach((btn, idx) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const cardIdx = [...document.querySelectorAll('.listing-card')].indexOf(btn.closest('.listing-card'));
            openInquiryModal(cardIdx, 'rent');
        });
    });

    // ═══════════════════════════════════════════════
    // ORDER INQUIRY MODAL
    // ═══════════════════════════════════════════════
    const inquiryModalOverlay = document.getElementById('inquiry-modal-overlay');
    const inquiryModalClose   = document.getElementById('inquiry-modal-close');
    const inquiryForm         = document.getElementById('inquiry-form');
    const inquiryListingRef   = document.getElementById('inquiry-listing-ref');
    let   currentInquiryListing = null;
    let   currentInquiryType    = 'buy';

    function openInquiryModal(listingIdx, type = 'buy') {
        closeListingModal();
        currentInquiryListing = listingIdx;
        currentInquiryType    = type;

        const d = listingData[listingIdx];
        if (d && inquiryListingRef) {
            inquiryListingRef.innerHTML = `
                <strong style="color:var(--text-primary)">${d.name}</strong> · ${d.rank} ·
                ${type === 'rent' ? (d.rentPrice || 'Rental') : (d.price || 'Purchase')}`;
        }

        // Set type toggle
        document.querySelectorAll('.iqt-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.type === type);
        });

        const rentOptions = document.getElementById('inquiry-rent-options');
        if (rentOptions) rentOptions.style.display = type === 'rent' ? 'flex' : 'none';

        inquiryModalOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    window.openInquiryModal = openInquiryModal;

    function closeInquiryModal() {
        inquiryModalOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }
    window.closeInquiryModal = closeInquiryModal;

    if (inquiryModalClose)   inquiryModalClose.addEventListener('click', closeInquiryModal);
    if (inquiryModalOverlay) inquiryModalOverlay.addEventListener('click', e => { if (e.target === inquiryModalOverlay) closeInquiryModal(); });

    // Order type toggle
    document.querySelectorAll('.iqt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.iqt-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentInquiryType = btn.dataset.type;
            const rentOptions = document.getElementById('inquiry-rent-options');
            if (rentOptions) rentOptions.style.display = currentInquiryType === 'rent' ? 'flex' : 'none';
        });
    });

    // Duration chips
    document.querySelectorAll('.dur-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.dur-chip').forEach(c => c.classList.remove('dur-chip--active'));
            chip.classList.add('dur-chip--active');
        });
    });

    // Form submit → WhatsApp
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name  = document.getElementById('inq-name')?.value.trim();
            const phone = document.getElementById('inq-phone')?.value.trim();
            const msg   = document.getElementById('inq-msg')?.value.trim();
            const dur   = document.querySelector('.dur-chip--active')?.dataset.dur || '';
            const d     = listingData[currentInquiryListing];

            if (!name || !phone) return;

            const listing  = d ? d.name : 'Unknown listing';
            const typeStr  = currentInquiryType === 'rent' ? `RENTAL (${dur})` : 'PURCHASE';
            const whatsappMsg = encodeURIComponent(
                `🎮 *VaultSkins Order Inquiry*\n\n` +
                `*Name:* ${name}\n` +
                `*Type:* ${typeStr}\n` +
                `*Listing:* ${listing}\n` +
                `*Phone:* ${phone}\n` +
                (msg ? `*Notes:* ${msg}` : '')
            );

            window.open(`https://wa.me/919999999999?text=${whatsappMsg}`, '_blank');
            closeInquiryModal();
        });
    }

    // Update Escape key handler
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeListingModal();
            closeInquiryModal();
        }
    });

    // ═══════════════════════════════════════════════
    // PROCESS SECTION — Stagger animation
    // ═══════════════════════════════════════════════
    if (typeof gsap !== 'undefined') {
        gsap.utils.toArray('.process-step').forEach((step, i) => {
            gsap.fromTo(step,
                { opacity: 0, y: 40 },
                {
                    opacity: 1, y: 0, duration: 0.7, delay: i * 0.12,
                    ease: 'power3.out',
                    scrollTrigger: { trigger: '.process-track', start: 'top 85%', once: true }
                }
            );
        });
        gsap.utils.toArray('.pg-item').forEach((item, i) => {
            gsap.fromTo(item,
                { opacity: 0, x: -20 },
                { opacity: 1, x: 0, duration: 0.5, delay: i * 0.08, ease: 'power2.out',
                  scrollTrigger: { trigger: '.process-guarantee', start: 'top 90%', once: true } }
            );
        });
    }

})();
