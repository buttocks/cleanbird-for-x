// Lightweight, dependency-free unit fixtures for the actual Premium guard.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'), path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','Cleanbird-Firefox.user.js'),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const code=section('  function normalizedText(', '  function updateOverlayState(')+section('  const PREMIUM_DIALOG_SELECTOR','  function updatePremiumNags(')+section('  function hideElement(', '  function ownPostHeader(');
class Node {
 constructor(tag='div',attrs={},text=''){this.tagName=tag;this.a=attrs;this.text=text;this.children=[];this.parentElement=null;this.dataset={};this.css={display:'block',visibility:'visible',opacity:'1'};this.isConnected=true;this.clicks=0}
 get textContent(){return [this.text,...this.children.map(c=>c.textContent)].join(' ')}
 getClientRects(){return this.isConnected&&this.css.display!=='none'?[{}]:[]}
 add(...children){for(const c of children){this.children.push(c);c.parentElement=this;}return this}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this);this.isConnected=false}
 getAttribute(k){return this.a[k]??null}
 matches(s){return s.replace(/:is\(([^()]*)\)/g,'$1').split(',').map(p=>p.trim()).filter(Boolean).some(p=>{
   if(p.startsWith('#'))return this.a.id===p.slice(1);
   if(p===':disabled')return !!this.a.disabled;
   const tag=p.match(/^[a-z][\w-]*/);if(tag&&tag[0]!==this.tagName)return false;
   const attrs=[...p.matchAll(/\[([\w:-]+)(?:="([^"]*)")?\]/g)];
   if(!tag&&!attrs.length)return false;
   return attrs.every(([,k,v])=>k==='data-cleanbird-hidden'?this.dataset.cleanbirdHidden===v:this.a[k]!=null&&(v===undefined||this.a[k]===v));
 })}
 closest(s){for(let n=this;n;n=n.parentElement)if(n.matches(s))return n;return null}
 querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 contains(n){return this===n||this.children.some(c=>c.contains(n))}
 click(){this.clicks++;this.onClick?.()}
}
const N=(...a)=>new Node(...a);
function build({route='/home',legacy=false,portal=false,close=true,nonpromo=false,other=false,off=false,full=false}={}){
 const root=N(),main=N('main'),layers=N('div',{id:'layers'}),body={style:{overflow:'hidden'}};
 root.add(main,layers);const backdrop=N('div',{id:'backdrop'});layers.add(backdrop);
 const modal=full?main:N('div',portal?{}:{role:'dialog','aria-modal':'true'});if(!full)layers.add(modal);
 const button=N('button',{'aria-label':'Close'},'×'),buy=N('button',{},'Subscribe');
 if(nonpromo)modal.add(N('h1',{},'Compose post'),N('textarea',{},'The Ultimate AI Subscription Plus Premium Super Ultra'));
 else if(legacy)modal.add(N('h2',{},'Subscribe to Premium'),buy);
 else modal.add(N('h1',{},'The Ultimate AI Subscription'),N('p',{},'Plus Premium Super Ultra'),buy);
 if(close)modal.add(button);
 if(other)layers.add(N('div',{role:'dialog'}).add(N('textarea')));
 main.inert=true;button.onClick=()=>{modal.remove();backdrop.remove();body.style.overflow='';main.inert=false};
 const document={body,fullscreenElement:null,querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),addEventListener:(type,fn)=>events[type]=fn};
 const events={};const location={pathname:route,href:'https://x.test'+route,origin:'https://x.test',replace:p=>{location.replaced=p}};
 const ctx=vm.createContext({document,location,URL,settings:{hidePremium:!off},panel:null,pendingHidden:null,OWN_UI:'#cleanbird-settings',TWEET:':is([data-testid="tweet"],[role="article"])',getComputedStyle:n=>n.css,getPrimaryColumn:()=>main,recordBlockedElement:()=>{},setTimeout:()=>{},queueScan:()=>{}});
 vm.runInContext(code,ctx);const run=s=>vm.runInContext(s,ctx);return {main,modal,backdrop,button,buy,body,location,events,ctx,run,scan:()=>run('updatePremiumDialogs()')};
}
{
 const x=build();x.scan();assert.equal(x.button.clicks,1);assert.equal(x.modal.isConnected,false);assert.equal(x.backdrop.isConnected,false);assert.equal(x.body.style.overflow,'');assert.equal(x.main.inert,false);assert.equal(x.buy.clicks,0);console.log('PASS native dismissal and backdrop/lock release');
}
for(const opts of [{legacy:true},{portal:true}]){const x=build(opts);x.scan();assert.equal(x.button.clicks,1);console.log('PASS',opts);}
for(const opts of [{nonpromo:true},{other:true},{off:true},{close:false},{route:'/i/premium_sign_up'}]){const x=build(opts);x.scan();assert.equal(x.button.clicks,0);assert.equal(x.buy.clicks,0);assert.equal(x.modal.isConnected,true);console.log('PASS preserved',opts);}
{
 const x=build();x.ctx.modal=x.modal;x.ctx.button=x.button;
 x.run('pendingHidden=new Set();hideElement(modal);hideElement(button);commitHidden()');assert.equal(x.modal.dataset.cleanbirdHidden,undefined);assert.equal(x.button.dataset.cleanbirdHidden,undefined);console.log('PASS modal and close control protected');
}
{
 const x=build({route:'/i/premium_sign_up'});x.run('observePremiumRoute("/home","/i/premium_sign_up")');x.scan();assert.equal(x.button.clicks,1);console.log('PASS unsolicited SPA modal');
}
{
 const x=build({route:'/i/premium_sign_up',close:false,full:true});x.run('observePremiumRoute("/home","/i/premium_sign_up");premiumRouteObservedAt=Date.now()-2000');x.scan();assert.equal(x.location.replaced,'/home');console.log('PASS full-page signup route return');
}
{
 const x=build();x.run('installPremiumNavigationGuard()');const a=N('a',{href:'/i/premium_sign_up'},'Premium');x.events.click({isTrusted:true,target:a,type:'click'});x.location.pathname='/i/premium_sign_up';x.run('observePremiumRoute("/home","/i/premium_sign_up")');x.scan();assert.equal(x.button.clicks,0);assert.equal(x.run('premiumReturnRoute'),'');console.log('PASS deliberate Premium navigation');
}
{
 const x=build();x.button.onClick=()=>{};x.scan();x.scan();assert.equal(x.button.clicks,1);console.log('PASS no click loop');
}
