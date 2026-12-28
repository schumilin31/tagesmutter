// Gemeinsames Skript für die deutsche (index.html) und die russische Seite (ru/index.html)
var formTexte = {
  de: {
    ok: 'Vielen Dank! Ihre Nachricht wurde gesendet.',
    fehler: 'Die Nachricht konnte leider nicht gesendet werden. Bitte rufen Sie mich an oder schreiben Sie an oxananagel@gmail.com.'
  },
  ru: {
    ok: 'Спасибо! Ваше сообщение отправлено.',
    fehler: 'К сожалению, сообщение не отправлено. Позвоните мне или напишите на oxananagel@gmail.com.'
  }
};

// Scroll reveal observer
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Animate schedule rows when parent becomes visible
      entry.target.querySelectorAll('.schedule-row').forEach(function(row) {
        row.classList.add('visible');
      });
    }
  });
}, { threshold: 0.1, rootMargin: '-60px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(function(el) {
  observer.observe(el);
});

// Also observe info cards individually for stagger effect
document.querySelectorAll('.info-card').forEach(function(el) {
  var parent = el.closest('.two-col, .contact-grid');
  if (parent) {
    var cardObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1, rootMargin: '-40px' });
    cardObserver.observe(el);
  }
});

// Kontaktformular: Erfolg nur melden, wenn der Server den Versand bestätigt
document.getElementById('kontakt-form').addEventListener('submit', function(e) {
  e.preventDefault();
  var form = this;
  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type=submit]');
  var texte = formTexte[document.documentElement.lang === 'ru' ? 'ru' : 'de'];
  status.textContent = '';
  button.disabled = true;
  fetch(form.action, { method: 'POST', body: new FormData(form) })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (!data.ok) throw new Error('nicht gesendet');
      form.reset();
      status.className = 'form-status ok';
      status.textContent = texte.ok;
    })
    .catch(function() {
      status.className = 'form-status fehler';
      status.textContent = texte.fehler;
    })
    .then(function() { button.disabled = false; });
});

function mail() {
  window.location.href = 'mailto:oxananagel@gmail.com';
}

document.querySelectorAll('.nav-links a').forEach(function(link) {
  link.addEventListener('click', function() {
    document.querySelector('.nav-links').classList.remove('active');
  });
});
