/**
 * Inline first-party tracker for grove-rendered article pages — emits view /
 * dwell / scroll / outbound / conversion / exit events to /api/track. No
 * external script, no cookies, no fingerprinting. Session id is per-tab
 * (sessionStorage), so refreshes count as new sessions which keeps dwell math
 * honest.
 *
 * Which click counts as what:
 *  - a link that stays inside this blog (same origin, under the blog's base
 *    path) → nothing; it is navigation, not a conversion or an exit.
 *  - a link to the business's own site (its hostname, any subdomain of it, or
 *    the owner's CTA host) → `conversion`. That covers the "Try {business}"
 *    banner AND the brand link the writer puts in the body of almost every
 *    article — which used to be invisible: it is the same host as the business,
 *    so it was never `outbound`, and it has no data-conv, so it was never a
 *    `conversion` either.
 *  - any other element marked data-conv → `conversion`.
 *  - any other link to a different host → `outbound`.
 */

export type TrackerScriptArgs = {
  postId: string;
  domainId: string;
  /** domains.hostname — the business's own site, e.g. www.oveners.com. */
  hostname: string;
  /** domains.cta_url, when the owner points the CTA somewhere other than home. */
  ctaUrl?: string | null;
  /** Where in-blog links hang off (blogLinkBase): a path like /blog or an absolute URL. */
  blogBase?: string | null;
};

const bareHost = (h: string) => h.replace(/^https?:\/\//, '').replace(/[/:].*$/, '').replace(/^www\./, '').toLowerCase();

/** The business hosts a click on which is a conversion. Exported for tests. */
export function ownHostsFor({ hostname, ctaUrl }: Pick<TrackerScriptArgs, 'hostname' | 'ctaUrl'>): string[] {
  const hosts = new Set<string>();
  const home = bareHost(hostname || '');
  if (home) hosts.add(home);
  if (ctaUrl) {
    try { const h = bareHost(new URL(ctaUrl).hostname); if (h) hosts.add(h); } catch { /* bad cta_url: home still counts */ }
  }
  return [...hosts];
}

export function buildTrackerScript({ postId, domainId, hostname, ctaUrl, blogBase }: TrackerScriptArgs): string {
  const endpoint = '/api/track';
  const own = ownHostsFor({ hostname, ctaUrl });
  return `(function(){
try{
var s=sessionStorage.getItem('g_sid');
if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('g_sid',s);}
var u=new URL(location.href);
var utm={utm_source:u.searchParams.get('utm_source')||undefined,utm_medium:u.searchParams.get('utm_medium')||undefined,utm_campaign:u.searchParams.get('utm_campaign')||undefined,query:u.searchParams.get('q')||undefined};
var post=function(extra){
  try{
    var body=JSON.stringify(Object.assign({post_id:${JSON.stringify(postId)},domain_id:${JSON.stringify(domainId)},session_id:s,referrer:document.referrer||undefined},utm,extra));
    if(navigator.sendBeacon){navigator.sendBeacon(${JSON.stringify(endpoint)},new Blob([body],{type:'application/json'}));}
    else{fetch(${JSON.stringify(endpoint)},{method:'POST',headers:{'content-type':'application/json'},body:body,keepalive:true}).catch(function(){});}
  }catch(e){}
};
var own=${JSON.stringify(own)};
var bare=function(h){return String(h||'').replace(/^www\\./,'').toLowerCase();};
var isOwn=function(h){for(var i=0;i<own.length;i++){if(h===own[i]||h.slice(-(own[i].length+1))==='.'+own[i])return true;}return false;};
var blogPath=null;
try{var bb=new URL(${JSON.stringify(blogBase || '')}||location.href,location.href);if(bb.host===location.host)blogPath=bb.pathname.replace(/\\/+$/,'');}catch(_){}
var inBlog=function(l){
  if(l.host!==location.host)return false;
  if(blogPath===null)return true;
  return l.pathname===blogPath||l.pathname.indexOf(blogPath+'/')===0||(l.pathname===location.pathname);
};
post({type:'view'});
var start=Date.now(),dwell=0,active=true,sentDepths={};
document.addEventListener('visibilitychange',function(){active=document.visibilityState==='visible';start=Date.now();});
setInterval(function(){if(active){dwell+=15000;post({type:'dwell',dwell_ms:dwell});}},15000);
window.addEventListener('scroll',function(){
  var h=document.documentElement;var max=(h.scrollTop+h.clientHeight)/h.scrollHeight*100;
  [25,50,75,100].forEach(function(d){if(max>=d&&!sentDepths[d]){sentDepths[d]=1;post({type:'scroll',scroll_depth:d});}});
},{passive:true});
document.addEventListener('click',function(e){
  var t=e.target;while(t&&t.tagName!=='A')t=t.parentElement;
  if(!t||!t.href)return;
  var l;try{l=new URL(t.href,location.href);}catch(_){return;}
  if(l.protocol!=='http:'&&l.protocol!=='https:')return;
  if(inBlog(l))return;
  var h=bare(l.hostname);
  if(isOwn(h)||t.hasAttribute('data-conv')){post({type:'conversion',outbound_url:t.href});return;}
  if(h!==bare(location.hostname))post({type:'outbound',outbound_url:t.href});
},true);
window.addEventListener('pagehide',function(){post({type:'exit',dwell_ms:dwell});});
}catch(e){}})();`;
}
