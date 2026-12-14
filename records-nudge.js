/* "Why keep records anyway?" box for states that ask for few or no homeschool records.
   Shown under the state picker on the laws, how-to-start and state resources pages.
   The list comes from printables/03-state-homeschool-rules/states.py: states whose
   "Records to keep" and "Testing" both start with "None". Re-check it each January and July
   with the state rules review. */
(function(){
  var LOW={ak:"Alaska",az:"Arizona",ar:"Arkansas",ct:"Connecticut",id:"Idaho",il:"Illinois",ia:"Iowa",ks:"Kansas",mi:"Michigan",ms:"Mississippi",ne:"Nebraska",nv:"Nevada",nj:"New Jersey",oh:"Ohio",ok:"Oklahoma",sd:"South Dakota",tx:"Texas",ut:"Utah",wi:"Wisconsin",wy:"Wyoming"};
  var NOTE={
    ia:"This is for independent private instruction. Iowa's other homeschool options have their own day and evaluation rules.",
    ne:"Nebraska does set school hours (1,032 elementary, 1,080 high school), so a simple log is the easiest way to show you met them.",
    wi:"Wisconsin does require 875 hours a year, so a simple log is the easiest way to show you met them."
  };
  var sel=document.getElementById('find')||document.getElementById('state');
  if(!sel)return;
  var anchor=sel.closest('.picker')||sel;
  var box=document.createElement('div');
  box.className='rec-nudge';box.hidden=true;box.setAttribute('aria-live','polite');
  anchor.parentNode.insertBefore(box,anchor.nextSibling);
  function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function show(code){
    var name=LOW[code];
    if(!name){box.hidden=true;box.innerHTML='';return;}
    box.innerHTML='<h3>Even though '+esc(name)+' doesn’t require homeschool records, here’s why to start now</h3>'+
      (NOTE[code]?'<p>'+esc(NOTE[code])+'</p>':'')+
      '<ul><li><b>High school transcripts and college:</b> you write the transcript, and it’s hard to rebuild years later.</li>'+
      '<li><b>Moving or going back to school:</b> a stricter state or a new school may ask what your child already covered.</li>'+
      '<li><b>Progress and motivation:</b> see each child’s gaps early, and let streaks and awards keep kids going.</li>'+
      '<li><b>A keepsake of the year:</b> field trips, books and projects, all in one place.</li></ul>'+
      '<p><a href="do-i-need-to-keep-homeschool-records.html">Why keep records anyway? 7 reasons</a> · <a href="printables.html">Free printable logs</a> · <a href="./">Log it in seconds with Lessonpath</a></p>';
    box.hidden=false;
  }
  function fromHash(){var h=location.hash.slice(1).toLowerCase();if(h.length===2)show(h);}
  sel.addEventListener('change',function(){show(sel.value);});
  window.addEventListener('hashchange',fromHash);
  if(sel.value)show(sel.value);else fromHash();
})();
