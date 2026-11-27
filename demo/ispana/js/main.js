(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  // заголовок hero выезжает снизу из-под маски
  gsap.from('.hero .line', { yPercent: 105, duration: 1.1, ease: 'power3.out', stagger: 0.12, delay: 0.1 });

  // hero-видео: «камера» наезжает на ногти.
  // Наезд при загрузке — на самом <video>, наезд при прокрутке — на его контейнере,
  // чтобы два движения не спорили за один transform. Заголовок в другом слое и не масштабируется.
  var vid = document.querySelector('.hero__img');
  var box = document.querySelector('.hero__video');
  if (vid && box) {
    var mobile = window.matchMedia('(max-width: 767px)').matches;
    var LOAD = mobile ? 1.06 : 1.15;   // наезд при загрузке
    var MAX = mobile ? 1.12 : 1.3;     // итог после прокрутки первого экрана
    var NAIL = { x: 0.64, y: 0.36 };   // ногти в кадре видео (доли ширины/высоты)

    // где ногти на экране с учётом object-fit: cover и object-position
    var nailPoint = function () {
      var vw = vid.videoWidth || 1280, vh = vid.videoHeight || 720;
      var w = vid.offsetWidth, h = vid.offsetHeight;
      var s = Math.max(w / vw, h / vh), dw = vw * s, dh = vh * s;
      var pos = getComputedStyle(vid).objectPosition.split(' ').map(parseFloat);
      return {
        x: (w - dw) * pos[0] / 100 + dw * NAIL.x,
        y: (h - dh) * pos[1] / 100 + dh * NAIL.y
      };
    };
    var setOrigins = function () {
      var p = nailPoint();
      vid.style.transformOrigin = p.x + 'px ' + p.y + 'px';
      box.style.transformOrigin = (vid.offsetLeft + p.x) + 'px ' + (vid.offsetTop + p.y) + 'px';
    };
    setOrigins();
    vid.addEventListener('loadedmetadata', setOrigins);
    window.addEventListener('resize', setOrigins);

    gsap.fromTo(vid, { scale: 1 }, { scale: LOAD, duration: 2.5, ease: 'power2.out', delay: 0.1 });

    // при прокрутке: продолжаем до MAX и чуть сдвигаем кадр к ногтям
    gsap.to(box, {
      scale: MAX / LOAD,
      x: function () { var p = nailPoint(); return (box.offsetWidth / 2 - (vid.offsetLeft + p.x)) * (mobile ? 0.06 : 0.12); },
      y: function () { var p = nailPoint(); return (box.offsetHeight / 2 - (vid.offsetTop + p.y)) * (mobile ? 0.06 : 0.12); },
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    });
  }

  // «Детали решают»: окно раскрывается на весь экран (clip-path — без пересчёта раскладки),
  // фото бровей мягко приближается к брови. scrub с небольшим сглаживанием — без рывков.
  var frame = document.querySelector('.reel__frame');
  if (frame) {
    var reelTl = gsap.timeline({
      scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: 0.6 }
    });
    reelTl.fromTo(frame, { clipPath: getComputedStyle(frame).getPropertyValue('--inset').trim() },
                         { clipPath: 'inset(0vh 0vw 0vh 0vw round 0px)', ease: 'none' }, 0)
          .fromTo('.reel__img', { scale: 1 }, { scale: 1.15, ease: 'none' }, 0);
  }
  // атмосферные полосы: лёгкий параллакс
  gsap.utils.toArray('.mood img').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
})();
