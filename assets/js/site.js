// Sends the contact form without leaving the page.
// If this script doesn't load, the form still posts to Formspree normally.
(function () {
  var form = document.getElementById('contact-form');
  if (!form || !window.fetch) return;
  var status = document.getElementById('form-status');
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
      status.textContent = 'Your message was sent. Quinn will reply by email.';
    }).catch(function () {
      status.className = 'form-status is-error';
      status.textContent = 'Your message wasn’t sent. Please try again, or call or text (949) 247-1973.';
    }).then(function () {
      button.disabled = false;
    });
  });

  // Close the phone menu after a link in it is tapped
  var menu = document.querySelector('.menu');
  if (menu) menu.addEventListener('click', function (event) {
    if (event.target.closest('a')) menu.open = false;
  });
})();
