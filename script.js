function startClusterScene(canvas) {
    const ctx = canvas?.getContext('2d');
    const field = document.createElement('canvas');
    const fieldCtx = field.getContext('2d');
    if (!ctx || !fieldCtx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lavender = '181, 150, 246';
    const blue = '121, 177, 249';
    const peach = '255, 187, 150';
    const ivory = '255, 231, 204';
    const tau = Math.PI * 2;
    let width, height, ratio, scale, centerX, centerY;
    let frame = 0;
    let start;

    function glow(layer, x, y, radius, flattening, angle, color, strength) {
        layer.save();
        layer.translate(x, y);
        layer.rotate(angle);
        layer.scale(1, flattening);
        const gradient = layer.createRadialGradient(0, 0, 0, 0, 0, radius);
        gradient.addColorStop(0, `rgba(${color}, ${strength})`);
        gradient.addColorStop(0.28, `rgba(${color}, ${strength * 0.42})`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);
        layer.fillStyle = gradient;
        layer.fillRect(-radius, -radius, radius * 2, radius * 2);
        layer.restore();
    }

    function drawField() {
        // Reuse the same sky and keep the background sources off the animation path.
        let seed = 2390;
        function random() {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            return seed / 4294967296;
        }

        fieldCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
        glow(fieldCtx, centerX, centerY, scale * 5, 0.42, -0.42, lavender, 0.37);
        glow(fieldCtx, width * 0.13, height * 0.72, scale * 4, 0.55, -0.48, blue, 0.27);
        glow(fieldCtx, width * 0.9, height * 0.18, scale * 3.4, 0.46, -0.28, peach, 0.22);

        const colors = [ivory, peach, blue, lavender];
        const count = Math.min(2100, Math.round(170 + width * height / 950));
        for (let i = 0; i < count; i++) {
            const angle = random() * tau;
            const distance = random() ** 0.65 * scale * 5;
            const clustered = i % 3 === 0;
            const x = clustered ? centerX + Math.cos(angle) * distance : random() * width;
            const y = clustered ? centerY + Math.sin(angle) * distance * 0.57 - (x - centerX) * 0.28 : random() * height;
            const color = colors[Math.floor(random() * colors.length)];
            const size = 0.32 + random() ** 4 * 2.6;
            const orientation = random() * Math.PI;
            if (size > 1.35) {
                glow(fieldCtx, x, y, size * 3.4, 0.42 + random() * 0.45, orientation, color, 0.46);
            }
            fieldCtx.fillStyle = `rgba(${color}, ${0.17 + random() * 0.5})`;
            fieldCtx.beginPath();
            fieldCtx.ellipse(x, y, size, size * 0.58, orientation, 0, tau);
            fieldCtx.fill();
        }

        for (const [x, y, radius] of [[0.12, 0.21, 11], [0.88, 0.22, 15], [0.91, 0.77, 9], [0.19, 0.72, 8]]) {
            const px = x * width;
            const py = y * height;
            glow(fieldCtx, px, py, radius, 1, 0, blue, 0.63);
            glow(fieldCtx, px, py, radius * 1.6, 0.05, 0, ivory, 0.88);
            glow(fieldCtx, px, py, radius * 1.6, 0.05, Math.PI / 2, ivory, 0.88);
        }
    }

    function drawMember(position, angle, size, color, tide) {
        const { x, y } = position;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        const tail = ctx.createLinearGradient(0, 0, size * 2.8, 0);
        tail.addColorStop(0, `rgba(${color}, ${tide * 0.23})`);
        tail.addColorStop(0.5, `rgba(${color}, ${tide * 0.38})`);
        tail.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = tail;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.16);
        ctx.bezierCurveTo(size * 0.95, -size * 0.55, size * 1.9, size * 0.62, size * 3.3, size * 0.26);
        ctx.bezierCurveTo(size * 2, size * 1.08, size * 0.84, -size * 0.04, 0, size * 0.28);
        ctx.fill();
        ctx.restore();

        glow(ctx, x, y, size * 1.36, 0.45, angle + 0.42, color, 0.68);
        glow(ctx, x, y, size * 0.57, 0.48, angle + 0.42, color, 0.79);
        glow(ctx, x, y, size * 0.24, 0.58, angle + 0.42, ivory, 0.98);
    }

    function paint(phase) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(field, 0, 0, width, height);
        const orbit = phase * tau;
        const offsetX = Math.cos(orbit) * scale * 0.91;
        const offsetY = Math.sin(orbit) * scale * 0.24 - offsetX * 0.42;
        const tide = 0.46 + 0.54 * Math.sin(orbit) ** 2;
        const angle = Math.atan2(offsetY, offsetX);

        glow(ctx, centerX, centerY, scale * 2.8, 0.45, angle, blue, 0.27 * tide);
        glow(ctx, centerX, centerY, scale * 2.2, 0.24, angle, lavender, 0.33 * tide);
        drawMember({ x: centerX + offsetX, y: centerY + offsetY }, angle, scale * 0.76, peach, tide);
        drawMember({ x: centerX - offsetX, y: centerY - offsetY }, angle + Math.PI, scale * 0.63, blue, tide);
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = field.width = Math.round(width * ratio);
        canvas.height = field.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        scale = Math.min(126, Math.max(39, Math.min(width, height) * 0.139));
        centerX = width < 760 ? width * 0.69 : width * 0.76;
        centerY = height * (width < 760 ? 0.81 : 0.78);
        drawField();
        if (!frame) paint(0.13);
    }

    function animate(now) {
        start ??= now;
        paint(0.13 + ((now - start) % 34000) / 34000);
        frame = requestAnimationFrame(animate);
    }

    function updateMotion() {
        cancelAnimationFrame(frame);
        frame = 0;
        start = undefined;
        if (reducedMotion.matches) paint(0.13);
        else if (!document.hidden) frame = requestAnimationFrame(animate);
    }

    resize();
    updateMotion();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', updateMotion);
    reducedMotion.addEventListener('change', updateMotion);
}

startClusterScene(document.getElementById('starCanvas'));

// === Переключение вкладок ===
document.addEventListener('DOMContentLoaded', function () {
    const navLinks = document.querySelectorAll('.nav-link[data-page]');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();

            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            pages.forEach(page => page.classList.remove('active'));

            const targetPage = this.getAttribute('data-page');
            const target = document.getElementById(targetPage);
            if (target) target.classList.add('active');

            window.scrollTo({ top: 0, behavior: 'smooth' });

            hamburger?.classList.remove('active');
            navMenu?.classList.remove('active');
        });
    });


    // === Мобильное меню ===
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.getElementById('links');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }


    // === Navbar Scroll Effect ===
    const navbar = document.querySelector('header nav.wrap') || document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (!navbar) return;
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });


    // === Scroll Animations ===
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, observerOptions);

    document.querySelectorAll(
        '.research-card, .publication-item, .timeline-item, .project-card, .contact-item, .detail-item'
    ).forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });


    // === Smooth Scroll (только для обычных якорей, не вкладок) ===
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        if (anchor.hasAttribute('data-page')) return;

        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({ top: offsetTop, behavior: 'smooth' });
            }
        });
    });
});


// === Переключение темы ===
document.addEventListener('DOMContentLoaded', function() {
    const tgl = document.getElementById('tgl');
    
    function toggleMode() {
        document.body.classList.toggle('light');
        const isLight = document.body.classList.contains('light');
        
        if (tgl) {
            tgl.textContent = isLight ? '☀️' : '🌙';
        }
        
        console.log('Theme switched:', isLight ? 'light' : 'dark');
    }
    
    // Инициализация иконки при загрузке
    if (tgl) {
        const isLight = document.body.classList.contains('light');
        tgl.textContent = isLight ? '☀️' : '🌙';
        
        // Добавляем обработчик клика
        tgl.addEventListener('click', function(e) {
            e.preventDefault();
            toggleMode();
        });
    }
});

// === Console ===
// console.log('%c✨ Welcome to the cosmos! ✨', 'color: #ff7e5f; font-size: 20px; font-weight: bold;');
// console.log('%c"Смотрим на одно и то же небо — но видим ли мы одно и то же?"', 'color: #c084fc; font-style: italic;');