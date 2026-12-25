/* Counts useful actions, by name only: never names, emails, messages or anything typed.
   It does nothing until a cookie-free analytics tool (Plausible or Umami) is added to the page. */
(function () {
  window.slTrack = function (name) {
    try { if (window.plausible) window.plausible(name); else if (window.umami) window.umami.track(name); } catch (e) {}
    dispatchEvent(new CustomEvent('sl-track', { detail: name }));
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button'); if (!a) return; var h = a.getAttribute('href') || '';
    if (/^mailto:/.test(h)) slTrack('email_click'); else if (/^tel:/.test(h)) slTrack('phone_click');
    else if (/enquiry=mockup/.test(h) || a.dataset.enquiry === 'mockup') slTrack('mockup_click');
    else if (/^\/work\//.test(h) || a.classList.contains('panel-shot')) slTrack('portfolio_visit');
  });
})();
