/* Lessonpath newsletter sign-up. Sends the email to a MailerLite embedded form.
   Paste the form's action URL below: in MailerLite, Forms > Embedded forms >
   (the Lessonpath form) > Overview > Embed > HTML code, copy the action="..." value.
   It looks like https://assets.mailerlite.com/jsonp/<account id>/forms/<form id>/subscribe
   Lessonpath form: "Lessonpath site signup (embedded)", group "Lessonpath Newsletter", double opt-in.
   This URL is public by design. Never put a MailerLite API key in this file. */
(function(){
  var MAILERLITE_FORM_ACTION = "https://assets.mailerlite.com/jsonp/2245416/forms/206593741476070760/subscribe";
  document.querySelectorAll('form.nl-form').forEach(function(f){
    var msg = f.querySelector('.nl-msg'), btn = f.querySelector('button'), input = f.querySelector('input[type=email]');
    function say(t, ok){ msg.textContent = t; msg.className = 'nl-msg ' + (ok ? 'ok' : 'err'); }
    function done(){
      f.reset(); say('Almost done! Check your inbox and tap the link to confirm.', true);
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'newsletter-signup-' + (f.getAttribute('data-source') || 'website'), title: 'Newsletter sign-up', event: true });
    }
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Please enter a valid email address.'); input.focus(); return; }
      if (f.querySelector('.nl-hp').value) return; // bot trap
      if (!MAILERLITE_FORM_ACTION) { say('Sign-up opens in a few days. Please check back soon!', true); return; }
      btn.disabled = true; say('Signing you up…', true);
      var data = new URLSearchParams();
      data.append('fields[email]', email);
      data.append('fields[signup_source]', f.getAttribute('data-source') || 'website');
      data.append('ml-submit', '1');
      data.append('anticsrf', 'true');
      fetch(MAILERLITE_FORM_ACTION, { method: 'POST', body: data })
        .then(function(r){ return r.json(); })
        .then(function(j){ if (j && j.success) done(); else throw new Error('rejected'); })
        .catch(function(err){
          if (err && err.message === 'rejected') { say('That email was not accepted. Please check it and try again.'); return; }
          // The reply couldn't be read (MailerLite may not allow it cross-site), but a
          // simple form POST still reaches MailerLite. Only report failure when offline.
          if (navigator.onLine === false) say('You seem to be offline. Please try again when you\'re connected.');
          else done();
        })
        .then(function(){ btn.disabled = false; });
    });
  });
})();
