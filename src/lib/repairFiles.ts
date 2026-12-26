/* Runs before anything else on the page. When a new version goes live, a file can be
   missing for a few seconds, and a browser may then remember "missing" for hours, so
   the page stays broken for that visitor. This asks for the file again, past the
   browser's memory, and reloads the page: at most three times in five minutes, and
   never while someone is filling in a form. A style file can fail before this script
   starts listening, so those are checked once the page has loaded. */
export const REPAIR_FILES = `(function(){
var KEY='flybit-repair',busy=false,typed=false;
addEventListener('input',function(){typed=true},true);
function repair(u){
  if(busy||typeof u!=='string'||u.indexOf(location.origin+'/_next/static/')!==0)return;
  var now=Date.now(),past;
  try{past=JSON.parse(sessionStorage.getItem(KEY)||'[]').filter(function(x){return now-x<300000})}catch(_){return}
  if(past.length>=3)return;
  busy=true;
  var again=function(){
    if(typed&&document.querySelector('form')){busy=false;return}
    try{sessionStorage.setItem(KEY,JSON.stringify(past.concat(now)))}catch(_){return}
    location.reload();
  };
  fetch(u,{cache:'reload'}).then(function(r){r.ok?again():setTimeout(again,4000)},function(){busy=false});
}
addEventListener('error',function(e){var t=e.target;repair(t&&(t.src||t.href))},true);
addEventListener('load',function(){
  document.querySelectorAll('link[rel="stylesheet"]').forEach(function(l){var ok=false;try{ok=l.sheet.cssRules.length>0}catch(_){}if(!ok)repair(l.href)});
});
})();`;
