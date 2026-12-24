/* Lessonpath kids' library: email offer for starter sets and subscriber extras.
   Single packs always download freely. Starter sets (about 20 favorite pages per subject) and a few extras are for newsletter subscribers.
   After someone confirms their email (newsletter-confirmed.html) or says they're already subscribed,
   this browser keeps one small note, localStorage "lp_unlocked" = "1". It holds no email or personal info.
   Load before newsletter.js (both deferred) so newsletter.js wires up the pop-up's form. */
(function(){
  var KEY = 'lp_unlocked', OFF = 'lp_offer_off', SEEN = 'lp_offer_seen';
  function get(s, k){ try { return s.getItem(k); } catch(e){ return null; } }
  function set(s, k, v){ try { s.setItem(k, v); } catch(e){} }
  function unlocked(){ return get(window.localStorage, KEY) === '1'; }
  function unlock(){ set(window.localStorage, KEY, '1'); render(); }
  function count(path){ if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: path, event: true }); }
  window.lpUnlock = unlock;

  if (document.body.hasAttribute('data-unlock')) set(window.localStorage, KEY, '1');

  // Pop-up (one per page), built here so newsletter.js can wire its form.
  var box = document.createElement('div');
  box.className = 'lpg-back'; box.hidden = true;
  box.innerHTML = '<div class="lpg" role="dialog" aria-modal="true" aria-labelledby="lpg-h">'
    + '<button type="button" class="lpg-x" aria-label="Close">×</button>'
    + '<p class="lpg-k"></p><h2 id="lpg-h"></h2><p class="lpg-p"></p>'
    + '<form class="nl-form" novalidate><label for="lpg-email" class="vh">Email address</label>'
    + '<div class="nl-row"><input id="lpg-email" type="email" name="email" autocomplete="email" placeholder="you@example.com" required><button type="submit" class="btn primary">Send it to me</button></div>'
    + '<input class="nl-hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="nl-msg" role="status" aria-live="polite"></p>'
    + '<p class="lpg-after" hidden>Already confirmed your email before, maybe on another device? <button type="button" class="lpg-un">Unlock my starter sets here</button></p>'
    + '<p class="note">Free. One short email every other week with a new free pack, unsubscribe anytime. <a href="privacy.html#newsletter">How we handle your email</a>.</p></form>'
    + '<button type="button" class="lpg-no">No thanks</button></div>';
  document.body.appendChild(box);
  var form = box.querySelector('form'), last = null, pending = null;
  function close(){ box.hidden = true; if (last) last.focus(); }
  function open(o){
    last = document.activeElement; pending = o.file || null;
    box.querySelector('.lpg-k').textContent = o.kicker;
    box.querySelector('#lpg-h').textContent = o.title;
    box.querySelector('.lpg-p').textContent = o.text;
    form.setAttribute('data-source', o.source);
    box.querySelector('.lpg-after').hidden = true;
    form.querySelector('.nl-msg').textContent = '';
    box.hidden = false; form.querySelector('input[type=email]').focus();
    count('offer-shown-' + o.source);
  }
  box.querySelector('.lpg-x').addEventListener('click', close);
  box.querySelector('.lpg-no').addEventListener('click', function(){ set(window.localStorage, OFF, String(Date.now())); close(); });
  box.addEventListener('click', function(e){ if (e.target === box) close(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !box.hidden) close(); });
  // After any sign-up on this page: offer "already confirmed before? unlock here" (re-entering an email
  // doesn't make a duplicate subscriber in MailerLite).
  document.addEventListener('nl-done', function(e){ var p = e.target.querySelector('.lpg-after'); if (p) p.hidden = false; });
  document.addEventListener('click', function(e){
    if (!e.target.classList || !e.target.classList.contains('lpg-un')) return;
    unlock(); count('unlock-returning');
    if (!box.hidden) { var f = pending; close(); if (f) location.href = f; }
  });

  // Gated buttons: starter sets and subscriber extras.
  function render(){
    var u = unlocked();
    document.querySelectorAll('a.gate').forEach(function(a){
      if (u) { a.href = a.getAttribute('data-file'); a.setAttribute('download', ''); a.textContent = a.getAttribute('data-open'); }
    });
    document.querySelectorAll('[data-when]').forEach(function(el){ el.hidden = (el.getAttribute('data-when') === 'unlocked') !== u; });
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a.gate');
    if (!a || unlocked()) return;
    e.preventDefault();
    open({ kicker: 'Free for subscribers', title: a.getAttribute('data-title'), text: a.getAttribute('data-text') || 'Join the free Lessonpath newsletter and it\'s yours. Confirm your email and the download opens.', source: a.getAttribute('data-source') || 'gate', file: a.getAttribute('data-file') });
  });

  // After a free pack download: offer that subject's starter set, at most once per visit.
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('.pcard a[download]');
    if (!a || unlocked() || get(window.sessionStorage, SEEN)) return;
    var off = +get(window.localStorage, OFF) || 0;
    if (Date.now() - off < 14 * 864e5) return;
    var sec = a.closest('[data-bundle]') || document.querySelector('[data-bundle]');
    if (!sec) return;
    set(window.sessionStorage, SEEN, '1');
    setTimeout(function(){
      open({ kicker: 'Your pack is downloading', title: 'Want our free ' + sec.getAttribute('data-bundle-short') + ' starter set?',
        text: 'Get ' + sec.getAttribute('data-bundle-pages') + ' of our favorite ' + sec.getAttribute('data-bundle-short') + ' pages in one PDF, plus a new free pack every two weeks by email.',
        source: 'pack-popup-' + sec.getAttribute('data-bundle'), file: null });
    }, 900);
  });
  render();
})();
