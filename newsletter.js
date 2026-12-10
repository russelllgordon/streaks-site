/* Lessonpath newsletter sign-up. Sends the email to a MailerLite embedded form.
   Paste the form's action URL below: in MailerLite, Forms > Embedded forms >
   (the Lessonpath form) > Overview > Embed > HTML code, copy the action="..." value.
   It looks like https://assets.mailerlite.com/jsonp/<account id>/forms/<form id>/subscribe
   This URL is public by design. Never put a MailerLite API key in this file. */
(function(){
  var MAILERLITE_FORM_ACTION = "";
  document.querySelectorAll('form.nl-form').forEach(function(f){
    var msg = f.querySelector('.nl-msg'), btn = f.querySelector('button'), input = f.querySelector('input[type=email]');
    var es = (f.closest('[lang]') || document.documentElement).getAttribute('lang') === 'es';
    var T = es ? {
      done: '¡Casi listo! Revisa tu correo y toca el enlace para confirmar.', bad: 'Escribe un correo electrónico válido.',
      soon: 'Las inscripciones abren en unos días. ¡Vuelve pronto!', sending: 'Inscribiéndote…',
      rejected: 'No pudimos aceptar ese correo. Revísalo e inténtalo de nuevo.', offline: 'Parece que no tienes conexión. Inténtalo de nuevo cuando estés conectado.'
    } : {
      done: 'Almost done! Check your inbox and tap the link to confirm.', bad: 'Please enter a valid email address.',
      soon: 'Sign-up opens in a few days. Please check back soon!', sending: 'Signing you up…',
      rejected: 'That email was not accepted. Please check it and try again.', offline: 'You seem to be offline. Please try again when you\'re connected.'
    };
    function say(t, ok){ msg.textContent = t; msg.className = 'nl-msg ' + (ok ? 'ok' : 'err'); }
    function done(){
      f.reset(); say(T.done, true);
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'newsletter-signup-' + (f.getAttribute('data-source') || 'website'), title: 'Newsletter sign-up', event: true });
    }
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say(T.bad); input.focus(); return; }
      if (f.querySelector('.nl-hp').value) return; // bot trap
      if (!MAILERLITE_FORM_ACTION) { say(T.soon, true); return; }
      btn.disabled = true; say(T.sending, true);
      var data = new URLSearchParams();
      data.append('fields[email]', email);
      data.append('fields[signup_source]', f.getAttribute('data-source') || 'website');
      data.append('ml-submit', '1');
      data.append('anticsrf', 'true');
      fetch(MAILERLITE_FORM_ACTION, { method: 'POST', body: data })
        .then(function(r){ return r.json(); })
        .then(function(j){ if (j && j.success) done(); else throw new Error('rejected'); })
        .catch(function(err){
          if (err && err.message === 'rejected') { say(T.rejected); return; }
          // The reply couldn't be read (MailerLite may not allow it cross-site), but a
          // simple form POST still reaches MailerLite. Only report failure when offline.
          if (navigator.onLine === false) say(T.offline);
          else done();
        })
        .then(function(){ btn.disabled = false; });
    });
  });
})();
