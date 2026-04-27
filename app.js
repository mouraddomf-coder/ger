/* ════════════════════════════════════════════
   GerSmart – app.js
   Interactive behaviours
════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── 1. Sidebar nav-group toggle ─── */
  const groupHeader = document.getElementById('nav-group-apps-header');
  const groupChildren = groupHeader
    ? groupHeader.nextElementSibling
    : null;
  const chevron = groupHeader
    ? groupHeader.querySelector('.chevron')
    : null;

  if (groupHeader && groupChildren) {
    groupHeader.addEventListener('click', () => {
      const isOpen = !groupChildren.classList.contains('collapsed');
      groupChildren.classList.toggle('collapsed', isOpen);
      if (chevron) {
        chevron.style.transform = isOpen ? 'rotate(-90deg)' : 'rotate(0deg)';
      }
    });
  }

  /* ─── 2. Nav items: highlight on click ─── */
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });

  /* ─── 3. Nav children: highlight on click ─── */
  const navChildren = document.querySelectorAll('.nav-child');
  navChildren.forEach(child => {
    child.addEventListener('click', e => {
      e.preventDefault();
      navChildren.forEach(c => c.classList.remove('active-child'));
      child.classList.add('active-child');
    });
  });

  /* ─── 4. Card selection ─── */
  const cards = document.querySelectorAll('.card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(c => {
        c.classList.remove('card-active');
        const body = c.querySelector('.card-body');
        if (body) body.classList.remove('card-body-highlight');
        const label = c.querySelector('.card-app-label');
        if (label && !label.classList.contains('card-label-blue')) {
          label.style.color = '';
        }
        const iconWrap = c.querySelector('.app-icon-orange');
        if (iconWrap) iconWrap.style.display = '';
        const inner = c.querySelector('.card-inner-content');
        // reset non-active
      });

      card.classList.add('card-active');
    });
  });

  /* ─── 5. Mobile sidebar toggle (tap logo) ─── */
  const sidebar = document.getElementById('sidebar');
  const logo = sidebar ? sidebar.querySelector('.sidebar-logo') : null;
  if (logo && window.innerWidth <= 640) {
    logo.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });
  }

  window.addEventListener('resize', () => {
    if (!sidebar) return;
    if (window.innerWidth > 640) {
      sidebar.classList.remove('mobile-open');
    }
  });

  /* ─── 6. Catalogue search live-filter ─── */
  const catalogueInput = document.getElementById('catalogue-search');
  if (catalogueInput) {
    catalogueInput.addEventListener('input', () => {
      const query = catalogueInput.value.trim().toLowerCase();
      cards.forEach(card => {
        const title = card.querySelector('.card-title');
        const label = card.querySelector('.card-app-label');
        const text = (
          (title ? title.textContent : '') +
          (label ? label.textContent : '')
        ).toLowerCase();

        if (!query || text.includes(query)) {
          card.style.display = '';
          card.style.opacity = '1';
        } else {
          card.style.opacity = '0.3';
          card.style.pointerEvents = 'none';
        }
      });
      if (!query) {
        cards.forEach(c => {
          c.style.display = '';
          c.style.opacity = '';
          c.style.pointerEvents = '';
        });
      }
    });
  }

  /* ─── 7. Ajouter button ripple effect ─── */
  const btnAjouter = document.getElementById('btn-ajouter');
  if (btnAjouter) {
    btnAjouter.addEventListener('click', () => {
      btnAjouter.style.transform = 'scale(0.97)';
      setTimeout(() => { btnAjouter.style.transform = ''; }, 150);
    });
  }

  /* ─── 8. Drag and Drop Cards (SortableJS) ─── */
  const cardsGrid = document.getElementById('cards-grid');
  if (cardsGrid && typeof Sortable !== 'undefined') {
    // 1. Restore saved order from localStorage
    const savedOrder = localStorage.getItem('gersmart-cards-order');
    if (savedOrder) {
      try {
        const orderArray = JSON.parse(savedOrder);
        // Physically reorder DOM elements
        orderArray.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            cardsGrid.appendChild(el);
          }
        });
      } catch (e) {
        console.error('Failed to parse saved cards order', e);
      }
    }

    // 2. Initialize Sortable
    Sortable.create(cardsGrid, {
      animation: 250, // Smooth transition
      easing: "cubic-bezier(1, 0, 0, 1)",
      ghostClass: 'sortable-ghost',
      dragClass: 'sortable-drag',
      chosenClass: 'sortable-chosen',
      delay: window.innerWidth <= 640 ? 200 : 0, // Delay on mobile to avoid accidental drags when scrolling
      delayOnTouchOnly: true, // Only delay on touch devices
      onEnd: function () {
        // Save new order
        const currentOrder = Array.from(cardsGrid.children)
          .filter(el => el.id) // Ensure it has an ID
          .map(el => el.id);
        localStorage.setItem('gersmart-cards-order', JSON.stringify(currentOrder));
      }
    });
  }

  /* ─── 9. Dynamic Background Image Upload ─── */
  const btnChangeBgs = document.querySelectorAll('.btn-change-bg');
  const globalBgUpload = document.getElementById('global-bg-upload');
  let activeCardForBgUpdate = null;

  if (globalBgUpload) {
    btnChangeBgs.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent card selection logic
        activeCardForBgUpdate = e.currentTarget.closest('.card');
        if (activeCardForBgUpdate) {
          globalBgUpload.click();
        }
      });
    });

    globalBgUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file || !activeCardForBgUpdate) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        activeCardForBgUpdate.style.setProperty('--card-bg-img', `url('${dataUrl}')`);
      };
      reader.readAsDataURL(file);

      // Clear the input so the same file can be uploaded again if needed
      e.target.value = '';
    });
  }

});
