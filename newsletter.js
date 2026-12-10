/* Lessonpath newsletter sign-up. Sends the email straight to Klaviyo's public
   client API. Only the PUBLIC key (6-character site ID) and list ID go here;
   never put Klaviyo's private API key in this file. */
(function(){
  var KLAVIYO_PUBLIC_KEY = "";   // Klaviyo: Settings > Account > API keys > Public API key
  var KLAVIYO_LIST_ID = "";      // Klaviyo: Audience > Lists > Lessonpath Newsletter > Settings
  document.querySelectorAll('form.nl-form').forEach(function(f){
    var msg = f.querySelector('.nl-msg'), btn = f.querySelector('button'), input = f.querySelector('input[type=email]');
    function say(t, ok){ msg.textContent = t; msg.className = 'nl-msg ' + (ok ? 'ok' : 'err'); }
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Please enter a valid email address.'); input.focus(); return; }
      if (f.querySelector('.nl-hp').value) return; // bot trap
      if (!KLAVIYO_PUBLIC_KEY || !KLAVIYO_LIST_ID) { say('Sign-up opens in a few days. Please check back soon!', true); return; }
      btn.disabled = true; say('Signing you up…', true);
      fetch('https://a.klaviyo.com/client/subscriptions?company_id=' + encodeURIComponent(KLAVIYO_PUBLIC_KEY), {
        method: 'POST',
        headers: { 'content-type': 'application/vnd.api+json', 'accept': 'application/vnd.api+json', 'revision': '2026-10-15' },
        body: JSON.stringify({ data: { type: 'subscription', attributes: {
            custom_source: f.getAttribute('data-source') || 'website',
            profile: { data: { type: 'profile', attributes: { email: email } } } },
          relationships: { list: { data: { type: 'list', id: KLAVIYO_LIST_ID } } } } })
      }).then(function(r){
        if (!r.ok) throw new Error(r.status);
        f.reset(); say('Almost done! Check your inbox and tap the link to confirm.', true);
        if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'newsletter-signup-' + (f.getAttribute('data-source') || 'website'), title: 'Newsletter sign-up', event: true });
      }).catch(function(){ say('Something went wrong. Please try again, or email russelllgordon@gmail.com.'); })
        .then(function(){ btn.disabled = false; });
    });
  });
})();
