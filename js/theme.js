// Theme boot: reads the saved theme before first paint; must load synchronously in <head>, not defer/async.
(function(){
var d=document.documentElement,KEY='theme';
function stored(){try{var v=localStorage.getItem(KEY);return v==='light'||v==='dark'?v:null}catch(e){return null}}
var m=stored();if(m)d.setAttribute('data-theme',m);
document.addEventListener('DOMContentLoaded',function(){
var btn=document.getElementById('theme');if(!btn)return;
var mq=window.matchMedia?matchMedia('(prefers-color-scheme: light)'):null;
var mD=document.querySelector('meta[name="theme-color"][media*="dark"]');
var mL=document.querySelector('meta[name="theme-color"][media*="light"]');
var ICON={
light:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
dark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
auto:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/></svg>'};
var LBL={en:{auto:'Theme: automatic (follows device)',light:'Theme: light',dark:'Theme: dark'},
ar:{auto:'المظهر: تلقائي (حسب الجهاز)',light:'المظهر: فاتح',dark:'المظهر: داكن'}};
function eff(){var v=stored();return v||(mq&&mq.matches?'light':'dark')}
function meta(t){if(!mD||!mL)return;if(t==='dark'){mD.media='all';mL.media='not all'}else{mD.media='not all';mL.media='all'}}
function metaAuto(){if(!mD||!mL)return;mD.media='(prefers-color-scheme: dark)';mL.media='(prefers-color-scheme: light)'}
function render(){
var v=stored();
if(v){d.setAttribute('data-theme',v);meta(v)}else{d.removeAttribute('data-theme');metaAuto()}
var lang=d.lang==='en'?'en':'ar';
var mode=v||'auto';
btn.innerHTML=ICON[mode];
btn.setAttribute('aria-label',LBL[lang][mode]);
btn.title=LBL[lang][mode]}
btn.addEventListener('click',function(){
var v=stored(),n;
if(!v)n=eff()==='dark'?'light':'dark';
else if(v==='light')n='dark';
else n=null;
try{if(n)localStorage.setItem(KEY,n);else localStorage.removeItem(KEY)}catch(e){}
render()});
if(mq&&mq.addEventListener)mq.addEventListener('change',function(){if(!stored())render()});
new MutationObserver(render).observe(d,{attributes:true,attributeFilter:['lang']});
render()});
})();
