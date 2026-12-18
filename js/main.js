  document.addEventListener('DOMContentLoaded', function() {
    const grid = document.getElementById('bentoGrid');
    const filterTrack = document.getElementById('filterTrack');
    const filterSlider = document.getElementById('filterSlider');
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const overlay = document.getElementById('projectOverlay');
    const overlayBox = document.getElementById('overlayBox');
    const closeBtn = document.getElementById('closeOverlayBtn');
    const modalItems = document.querySelectorAll('.modal-content-item');

    const initialOrder = Array.from(grid.querySelectorAll('.bento-item'));

    function syncGridRows() {
      const first1x1 = grid.querySelector('.span-1x1');
      if (first1x1) {
        const width = first1x1.getBoundingClientRect().width;
        grid.style.gridAutoRows = width + 'px';
      }
    }
    syncGridRows();
    window.addEventListener('resize', () => {
      syncGridRows();
      const activeBtn = filterTrack.querySelector('.filter-btn.active');
      if (activeBtn) moveSliderToButton(activeBtn, false);
    });

    function moveSliderToButton(button, animate = true) {
      if (!animate) {
        filterSlider.style.transition = 'none';
      } else {
        filterSlider.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), width 0.3s cubic-bezier(0.22, 1, 0.36, 1)';
      }
      const left = button.offsetLeft - 5;
      const width = button.offsetWidth;
      filterSlider.style.width = width + 'px';
      filterSlider.style.transform = `translateX(${left}px)`;
    }

    setTimeout(() => {
      const initialActive = filterTrack.querySelector('.filter-btn.active');
      if (initialActive) moveSliderToButton(initialActive, false);
    }, 50);

    function activateFilter(button) {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      moveSliderToButton(button, true);

      const filterValue = button.getAttribute('data-filter');

      animateGridRearrange(() => {
        grid.dataset.filter = filterValue;
        const items = Array.from(grid.querySelectorAll('.bento-item'));

        if (filterValue === 'all') {
          items.forEach(item => item.classList.remove('dimmed'));
          initialOrder.forEach(item => grid.appendChild(item));
          return;
        }

        const matched = [], unmatched = [];
        items.forEach(item => {
          if (item.getAttribute('data-category') === filterValue) {
            item.classList.remove('dimmed');
            matched.push(item);
          } else {
            item.classList.add('dimmed');
            unmatched.push(item);
          }
        });

        matched.forEach(item => grid.appendChild(item));
        unmatched.forEach(item => grid.appendChild(item));
      });
    }

    filterButtons.forEach(button => {
      button.addEventListener('click', () => activateFilter(button));
    });

    function animateGridRearrange(rearrangeCallback) {
      const items = Array.from(grid.querySelectorAll('.bento-item'));
      const firstRects = new Map();
      items.forEach(item => {
        firstRects.set(item, item.getBoundingClientRect());
      });

      rearrangeCallback();

      items.forEach(item => {
        const first = firstRects.get(item);
        const last = item.getBoundingClientRect();
        const deltaX = first.left - last.left;
        const deltaY = first.top - last.top;

        if (deltaX !== 0 || deltaY !== 0) {
          item.style.transition = 'none';
          item.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
          item.offsetHeight;
          item.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease';
          item.style.transform = 'translate(0, 0)';
        }
      });
    }

    let isDragging = false;
    new Sortable(grid, {
      disabled: window.matchMedia('(pointer: coarse)').matches,
      animation: 350,
      ghostClass: 'sortable-ghost',
      onStart: () => { isDragging = true; },
      onEnd: () => { 
        setTimeout(() => { isDragging = false; }, 100);
        syncGridRows();
      }
    });

    /* --- EDITORIAL LIGHTBOX LOGICA --- */
    const coverCards = document.querySelectorAll('.cover-card');
    const lightboxImg = document.getElementById('lightboxImage');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');

    let currentPages = [];
    let currentIndex = 0;

    const sharedDenBoschPages = [
      "assets/images/den-bosch-magazine-inhoudsopgave.webp",
      "assets/images/den-bosch-magazine-spread1.webp",
      "assets/images/den-bosch-magazine-spread2.webp",
      "assets/images/den-bosch-magazine-spread3.webp",
      "assets/images/den-bosch-magazine-spread4.webp",
      "assets/images/den-bosch-magazine-spread5.webp",
      "assets/images/den-bosch-magazine-spread6.webp",
      "assets/images/den-bosch-magazine-spread7.webp",
      "assets/images/den-bosch-magazine-spread8.webp"
    ];

    const magazineData = {
      denbosch: {
        title: "Den Bosch Magazine",
        cover: "assets/images/magazine-den-bosch-magazine.webp"
      },
      hoeksche: {
        title: "Hoeksche Zaken",
        cover: "assets/images/magazine-hoeksche-zaken.webp"
      },
      hockey: {
        title: "Hockeyclub Den Bosch",
        cover: "assets/images/magazine-hockeyclub-den-bosch.webp"
      },
      excelsior: {
        title: "Excelsior Rotterdam",
        cover: "assets/images/magazine-excelsior-rotterdam.webp"
      }
    };

    function loadMagazine(magKey) {
      const mag = magazineData[magKey];
      lightboxTitle.textContent = mag.title;
      currentPages = [mag.cover, ...sharedDenBoschPages];
      currentIndex = 0;
      updateLightboxImage();
    }

    function updateLightboxImage() {
      lightboxImg.src = currentPages[currentIndex];
      lightboxCounter.textContent = `Pagina ${currentIndex + 1} / ${currentPages.length}`;
      prevBtn.style.opacity = currentIndex === 0 ? '0.2' : '1';
      nextBtn.style.opacity = currentIndex === currentPages.length - 1 ? '0.2' : '1';
    }

    coverCards.forEach(card => {
      card.addEventListener('click', function() {
        coverCards.forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        loadMagazine(this.getAttribute('data-mag'));
      });
    });

    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        updateLightboxImage();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (currentIndex < currentPages.length - 1) {
        currentIndex++;
        updateLightboxImage();
      }
    });

    /* KLIK OP TEGEL -> OPEN UNIEKE OVERLAY */
    grid.addEventListener('click', function(e) {
      if (isDragging) return;
      const tile = e.target.closest('.bento-item');
      if (!tile || tile.getAttribute('data-no-overlay') === 'true') return;

      const targetModalId = tile.getAttribute('data-target-modal');
      
      modalItems.forEach(modal => {
        modal.style.display = modal.id === targetModalId ? 'block' : 'none';
      });

      // Als de editorial modal opent, laad standaard het eerste magazine (Den Bosch)
      if (targetModalId === 'modal-editorial') {
        coverCards.forEach((c, idx) => {
          if (idx === 0) c.classList.add('active');
          else c.classList.remove('active');
        });
        loadMagazine('denbosch');
      }

      const overlayContentArea = document.querySelector('.overlay-content');
      if (overlayContentArea) overlayContentArea.scrollTop = 0;

      const tileRect = tile.getBoundingClientRect();
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      const tileCenterX = tileRect.left + tileRect.width / 2;
      const tileCenterY = tileRect.top + tileRect.height / 2;

      const originX = (tileCenterX / windowWidth) * 100;
      const originY = (tileCenterY / windowHeight) * 100;

      overlayBox.style.setProperty('--origin-x', `${originX}%`);
      overlayBox.style.setProperty('--origin-y', `${originY}%`);
      
      overlay.classList.add('open');
    });

    function closeOverlay() {
      overlay.classList.remove('open');
    }

    closeBtn.addEventListener('click', closeOverlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeOverlay(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlay(); });
  });
