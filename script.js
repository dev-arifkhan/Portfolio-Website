// ---------- Mobile menu ----------
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
navLinks.querySelectorAll('a').forEach(link =>
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  })
);

// ---------- Reveal on scroll + animate skill bars ----------
const skillBars = document.querySelectorAll('.skill em');
skillBars.forEach(bar => {
  bar.dataset.width = bar.style.width;
  bar.style.width = '0';
});

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('.skill em').forEach(bar => {
        bar.style.width = bar.dataset.width;
      });
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ---------- Typing effect for the hero title ----------
(function () {
  const hi = document.querySelector('.typed-hi');
  const name = document.querySelector('.typed-name');
  if (!hi || !name) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hiText = hi.dataset.text;
  const nameText = name.dataset.text;
  hi.textContent = '';
  name.textContent = '';

  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  hi.after(cursor);

  function typeInto(el, text, speed, done) {
    const node = document.createTextNode('');
    el.prepend(node);
    let i = 0;
    (function tick() {
      node.data = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, speed);
      else if (done) setTimeout(done, 250);
    })();
  }

  setTimeout(() => {
    typeInto(hi, hiText, 90, () => {
      name.appendChild(cursor); // cursor follows onto the name line
      typeInto(name, nameText, 120);
    });
  }, 500);
})();

// ---------- Year ----------
document.querySelector('#year').textContent = new Date().getFullYear();

// ---------- Active nav link on scroll ----------
const sections = document.querySelectorAll('main section[id]');
const links = document.querySelectorAll('.nav-links a:not(.nav-cta)');
const spy = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l =>
          l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id)
        );
      }
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);
sections.forEach(s => spy.observe(s));

// ---------- Back to top ----------
const toTop = document.querySelector('.back-to-top');
window.addEventListener('scroll', () => {
  toTop.classList.toggle('show', window.scrollY > 600);
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ---------- Contact form -> your email (via FormSubmit) ----------
// Messages are delivered to this address. Change it here if needed.
const CONTACT_EMAIL = 'arifkhan250905@gmail.com';

const form = document.querySelector('#contact-form');
const statusEl = document.querySelector('#form-status');
const submitBtn = form.querySelector('button[type="submit"]');
const btnText = submitBtn.querySelector('.btn-text');

function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = 'form-status ' + (type || '');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  setStatus('', '');

  // Basic validation
  let valid = true;
  form.querySelectorAll('input[required], textarea[required]').forEach(field => {
    const ok = field.checkValidity() && field.value.trim() !== '';
    field.classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  });
  if (!valid) {
    setStatus('Please fill in all fields correctly.', 'error');
    return;
  }

  // Spam bots fill the hidden honeypot field
  if (form.querySelector('[name="_honey"]').value) return;

  const data = new FormData(form);
  data.append('_subject', 'Portfolio message: ' + data.get('subject'));
  data.append('_template', 'table');
  data.append('_captcha', 'false');
  data.append('_replyto', data.get('email'));

  submitBtn.disabled = true;
  btnText.textContent = 'Sending…';

  try {
    const response = await fetch('https://formsubmit.co/ajax/' + CONTACT_EMAIL, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data
    });
    const result = await response.json();
    if (response.ok && (result.success === true || result.success === 'true')) {
      form.reset();
      setStatus('Thank you! Your message has been sent. I will reply soon.', 'success');
    } else {
      throw new Error(result.message || 'Request failed');
    }
  } catch (err) {
    setStatus(
      'Sorry, something went wrong. Please email me directly at ' + CONTACT_EMAIL + '.',
      'error'
    );
  } finally {
    submitBtn.disabled = false;
    btnText.textContent = 'Send Message ↗';
  }
});

form.querySelectorAll('input, textarea').forEach(field =>
  field.addEventListener('input', () => field.classList.remove('invalid'))
);
