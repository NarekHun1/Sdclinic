(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function addWinterDecorations() {
        const header = document.querySelector('header');
        if (header) {
            const leftSprig = document.createElement('img');
            leftSprig.className = 'winter-corner winter-corner-left';
            leftSprig.src = './media/winter-header-fir.png';
            leftSprig.alt = '';
            leftSprig.setAttribute('aria-hidden', 'true');
            header.appendChild(leftSprig);

            const rightSprig = document.createElement('img');
            rightSprig.className = 'winter-corner winter-corner-right';
            rightSprig.src = './media/winter-header-fir.png';
            rightSprig.alt = '';
            rightSprig.setAttribute('aria-hidden', 'true');
            header.appendChild(rightSprig);
        }

        const path = window.location.pathname;
        const isHomePage = path.endsWith('/index.html') || path.endsWith('/');
        const mainContainer = isHomePage && document.querySelector('.main-container');
        if (mainContainer) {
            const snowbank = document.createElement('div');
            snowbank.className = 'winter-snowbank';
            snowbank.setAttribute('aria-hidden', 'true');
            mainContainer.appendChild(snowbank);

            const winterDecorPair = document.createElement('div');
            winterDecorPair.className = 'winter-decor-pair';
            winterDecorPair.setAttribute('aria-hidden', 'true');

            const gifts = document.createElement('img');
            gifts.className = 'winter-gifts';
            gifts.src = './media/winter-gifts.png';
            gifts.alt = '';
            winterDecorPair.appendChild(gifts);

            const sideTree = document.createElement('img');
            sideTree.className = 'winter-side-tree';
            sideTree.src = './media/winter-tree-full.png';
            sideTree.alt = '';
            sideTree.setAttribute('aria-hidden', 'true');
            winterDecorPair.appendChild(sideTree);
            mainContainer.appendChild(winterDecorPair);
        }
    }

    addWinterDecorations();
    if (reducedMotion.matches) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'site-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let lastFrame = 0;
    const flakes = [];

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -8,
            radius: 0.85 + Math.random() * 1.75,
            speed: 0.55 + Math.random() * 1.55,
            drift: -0.22 + Math.random() * 0.44,
            sway: 0.15 + Math.random() * 0.5,
            phase: Math.random() * Math.PI * 2,
            opacity: 0.5 + Math.random() * 0.46,
            crystal: Math.random() > 0.88
        };
    }

    function resize() {
        pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        const count = Math.min(width < 700 ? 48 : Math.round(width / 9), 170);
        while (flakes.length < count) flakes.push(createFlake(true));
        flakes.length = count;
    }

    function drawCrystal(flake, time) {
        const arm = flake.radius * 1.8;
        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(Math.sin(time * 0.0003 + flake.phase) * 0.55);
        context.strokeStyle = `rgba(238, 249, 255, ${flake.opacity * 0.72})`;
        context.lineWidth = 0.8;
        context.lineCap = 'round';
        for (let i = 0; i < 3; i += 1) {
            context.rotate(Math.PI / 3);
            context.beginPath();
            context.moveTo(-arm, 0);
            context.lineTo(arm, 0);
            context.stroke();
            context.beginPath();
            context.moveTo(arm * 0.55, 0);
            context.lineTo(arm * 0.82, -arm * 0.23);
            context.moveTo(arm * 0.55, 0);
            context.lineTo(arm * 0.82, arm * 0.23);
            context.moveTo(-arm * 0.55, 0);
            context.lineTo(-arm * 0.82, -arm * 0.23);
            context.moveTo(-arm * 0.55, 0);
            context.lineTo(-arm * 0.82, arm * 0.23);
            context.stroke();
        }
        context.restore();
    }

    function animate(time) {
        window.requestAnimationFrame(animate);
        if (time - lastFrame < 32 || document.visibilityState !== 'visible') return;
        const delta = Math.min((time - (lastFrame || time)) / 16.67, 2);
        lastFrame = time;
        context.clearRect(0, 0, width, height);

        for (const flake of flakes) {
            flake.y += flake.speed * delta;
            flake.x += (flake.drift + Math.sin(time * 0.0007 + flake.phase) * flake.sway) * delta;
            if (flake.y > height + 12) Object.assign(flake, createFlake());
            if (flake.x < -12) flake.x = width + 8;
            if (flake.x > width + 12) flake.x = -8;

            if (flake.crystal) {
                drawCrystal(flake, time);
            } else {
                context.beginPath();
                context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
                context.fillStyle = `rgba(250, 253, 255, ${flake.opacity})`;
                context.shadowColor = 'rgba(156, 191, 222, 0.62)';
                context.shadowBlur = 3.5;
                context.fill();
                context.shadowBlur = 0;
            }
        }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.requestAnimationFrame(animate);
})();
