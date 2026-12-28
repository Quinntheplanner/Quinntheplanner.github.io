(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (selector) { return document.querySelector(selector); };

  /* A burst of pink petals: when you tap the crown, and when a message is sent */
  function petals(x, y) {
    if (calm || !document.body.animate) return;
    var colors = ['#eda3ca', '#f7cbe1', '#cf6a9f', '#fbe3ef'];
    for (var i = 0; i < 36; i++) {
      var petal = document.createElement('i');
      petal.className = 'petal';
      petal.style.left = x + 'px';
      petal.style.top = y + 'px';
      petal.style.background = colors[i % colors.length];
      document.body.appendChild(petal);
      var angle = Math.random() * Math.PI * 2;
      var reach = 60 + Math.random() * 170;
      var dx = Math.cos(angle) * reach, dy = Math.sin(angle) * reach - 90;
      var spin = Math.random() * 720 - 360;
      petal.animate([
        { transform: 'translate(0, 0) rotate(0) scale(.3)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + spin / 2 + 'deg) scale(1)', opacity: 1, offset: .35, easing: 'ease-in' },
        { transform: 'translate(' + dx * 1.3 + 'px,' + (dy + 380) + 'px) rotate(' + spin + 'deg) scale(.9)', opacity: 0 }
      ], { duration: 1700 + Math.random() * 1100, easing: 'ease-out' }).onfinish = petal.remove.bind(petal);
    }
  }
  function petalsFrom(element) {
    var box = element.getBoundingClientRect();
    petals(box.left + box.width / 2, box.top + box.height / 2);
  }

  window.quinnPetals = petalsFrom; // the questionnaire page uses it too

  /* "I'm a dreamer..." To change the words, edit this list */
  var typed = $('#typed');
  if (typed && !calm) {
    var words = ['a dreamer', 'an event planner', 'a coordinator', 'a teacher at heart'];
    var word = 0, length = words[0].length, erasing = true;
    typed.classList.add('typing');
    var step = function () {
      length += erasing ? -1 : 1;
      typed.textContent = words[word].slice(0, length);
      var wait = erasing ? 45 : 90;
      if (erasing && length === 0) { erasing = false; word = (word + 1) % words.length; wait = 250; }
      else if (!erasing && length === words[word].length) { erasing = true; wait = 2200; }
      setTimeout(step, wait);
    };
    setTimeout(step, 2200);
  }

  /* Tick the checklist as it scrolls into view */
  var jobs = document.querySelectorAll('.steps li');
  if (jobs.length && !calm && 'IntersectionObserver' in window) {
    var next = 0;
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        seen.unobserve(entry.target);
        next = Math.max(Date.now() + 150, next + 220);
        setTimeout(function () {
          entry.target.classList.remove('todo');
          entry.target.classList.add('ticked');
        }, next - Date.now());
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    jobs.forEach(function (job) { job.classList.add('todo'); seen.observe(job); });
  }

  /* Tap a photo to see it larger */
  var viewer = $('.viewer');
  if (viewer && viewer.showModal) {
    document.querySelectorAll('.scrapbook .polaroid').forEach(function (photo) {
      photo.addEventListener('click', function () {
        var small = photo.querySelector('img'), large = viewer.querySelector('img');
        large.src = photo.dataset.full;
        large.alt = small.alt;
        viewer.querySelector('.hand').textContent = photo.querySelector('.hand').textContent;
        viewer.showModal();
      });
    });
    viewer.addEventListener('click', function (event) { if (event.target === viewer) viewer.close(); });
  }

  var crown = $('.crown');
  if (crown) crown.addEventListener('click', function () { petalsFrom(crown); });

  /* Menu and chat bubble close after a link in them is tapped */
  ['.menu', '.chat'].forEach(function (name) {
    var box = $(name);
    if (box) box.addEventListener('click', function (event) {
      if (event.target.closest('a')) box.open = false;
    });
  });

  /* On desktop, show the floating burger once the header has scrolled away */
  var menu = $('.menu'), header = $('.header');
  if (menu && header && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var gone = !entries[entries.length - 1].isIntersecting;
      menu.classList.toggle('show', gone);
      if (!gone) menu.open = false;
    }).observe(header);
  }

  /* Menu and chat bubble also close with Escape or a tap anywhere else */
  document.addEventListener('click', function (event) {
    document.querySelectorAll('.menu[open], .chat[open]').forEach(function (box) {
      if (!box.contains(event.target)) box.open = false;
    });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.menu[open], .chat[open]').forEach(function (box) { box.open = false; });
  });

  /* Hide the chat bubble next to the contact form, so it never covers a field */
  var chat = $('.chat'), contact = $('.contact');
  if (chat && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var there = entries[entries.length - 1].isIntersecting;
      chat.classList.toggle('away', there);
      if (there) chat.open = false;
    }).observe(contact);
  }

  /* Send the contact form without leaving the page.
     If this script doesn't load, the form still posts to Formspree normally. */
  var form = $('#contact-form');
  if (!form || !window.fetch) return;
  var status = $('#form-status');
  var button = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    button.disabled = true;
    status.className = 'form-status';
    status.textContent = 'Sending…';
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error('Formspree returned ' + response.status);
      form.reset();
      status.textContent = 'Yay, I got it! I’ll reply by email.';
      petalsFrom(button);
    }).catch(function () {
      status.className = 'form-status is-error';
      status.textContent = 'Your message wasn’t sent. Please try again, or call or text me at (949) 247-1973.';
    }).then(function () {
      button.disabled = false;
    });
  });
})();
