// Utilidades generales y UI
document.addEventListener('DOMContentLoaded', () => {
  // Año en footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Menú hamburguesa
  const hamburgerBtn = document.querySelector('.hamburger');
  const menuEl = document.getElementById('menu');
  if (hamburgerBtn && menuEl) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = menuEl.classList.toggle('is-open');
      hamburgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Cerrar al navegar
    menuEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuEl.classList.remove('is-open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scroll suave para anclas internas de la misma página
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const targetId = a.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Validación de formulario de contacto (si existe en la página)
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      const name = contactForm.querySelector('input[name="name"]');
      const email = contactForm.querySelector('input[name="email"]');
      const message = contactForm.querySelector('textarea[name="message"]');
      const errorEl = contactForm.querySelector('.error');

      const errors = [];
      if (!name.value.trim()) errors.push('El nombre es obligatorio.');
      if (!email.value.trim()) {
        errors.push('El correo es obligatorio.');
      } else if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
        errors.push('El correo no es válido.');
      }
      if (!message.value.trim()) errors.push('El mensaje es obligatorio.');

      if (errors.length > 0) {
        e.preventDefault();
        if (errorEl) errorEl.textContent = errors.join(' ');
      } else if (errorEl) {
        errorEl.textContent = '';
      }
    });
  }

  // Carrusel simple (si existe en la página)
  const carousel = document.querySelector('.carousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel__track');
    const slides = Array.from(carousel.querySelectorAll('.carousel__slide'));
    const prevBtn = carousel.querySelector('[data-action="prev"]');
    const nextBtn = carousel.querySelector('[data-action="next"]');
    let index = 0;

    function update() {
      const offset = -index * 100;
      track.style.transform = `translateX(${offset}%)`;
    }

    function goPrev() {
      index = (index - 1 + slides.length) % slides.length;
      update();
    }

    function goNext() {
      index = (index + 1) % slides.length;
      update();
    }

    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', goPrev);
      nextBtn.addEventListener('click', goNext);
    }

    // Auto play opcional
    let autoplay = setInterval(goNext, 5000);
    carousel.addEventListener('mouseenter', () => clearInterval(autoplay));
    carousel.addEventListener('mouseleave', () => (autoplay = setInterval(goNext, 5000)));
  }
});


