// Structural regression fixtures. No real browser/rendering is used.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','Cleanbird-Firefox.user.js'),'utf8');
const code=src.slice(src.indexOf('  function directColumn'),src.indexOf('  function tabLabel'));
function splitSelector(s){
  // Expand the userscript's only functional pseudo selector for the fixture.
  s=s.replace(/:is\(([^()]*)\)/g,'$1');
  return s.split(',').map(x=>x.trim()).filter(Boolean);
}
function rect(x,w,h=1800){return {x,left:x,right:x+w,width:w,height:h,top:0,bottom:h}}
class Node {
  constructor(tag='div',attrs={},r=rect(0,1280),display='block',text=''){
    this.tagName=tag.toUpperCase();this.a={...attrs};this.r=r;this.css={display,flexDirection:'row'};this.textContent=text;
    this.children=[];this.parentElement=null;this.dataset={};this.isConnected=true;
    this.style={props:{},setProperty:(k,v)=>this.style.props[k]=v,getPropertyValue:k=>this.style.props[k]||'',removeProperty:k=>delete this.style.props[k]};
    this.clientWidth=r.width;this.scrollHeight=r.height;this.clientHeight=r.height;
  }
  add(...nodes){for(const n of nodes){this.children.push(n);n.parentElement=this;}return this;}
  getBoundingClientRect(){return this.css.display==='none'?rect(0,0,0):this.r}
  contains(n){return this===n||this.children.some(c=>c.contains(n))}
  getAttribute(k){return this.a[k]??null}
  setAttribute(k,v){this.a[k]=String(v)}
  removeAttribute(k){delete this.a[k]}
  hasAttribute(k){return Object.hasOwn(this.a,k)}
  toggleAttribute(k,v){if(v)this.a[k]='';else delete this.a[k]}
  matches(s){return splitSelector(s).some(part=>{
    if(part.startsWith('#'))return this.a.id===part.slice(1);
    let tag=part.match(/^[a-z][\w-]*/i);if(tag&&this.tagName!==tag[0].toUpperCase())return false;
    for(let m of part.matchAll(/\[([\w:-]+)(?:(\^=|\*=|=)"([^"]*)"(?: i)?)?\]/g)){
      const [,k,op,v]=m;let a=this.getAttribute(k);if(a===null)return false;
      if(op==='='&&a!==v||op==='^='&&!a.startsWith(v)||op==='*='&&!a.includes(v))return false;
    }return !!tag||part.startsWith('[');
  })}
  querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)])}
  querySelector(s){return this.querySelectorAll(s)[0]||null}
  closest(s){for(let n=this;n;n=n.parentElement)if(n.matches(s))return n;return null}
}
function fixture(type){
  const html=new Node('html',{},rect(0,1920)),body=new Node('body',{},rect(0,1920)),shell=new Node('div',{},rect(320,1280),'flex');
  const nav=new Node('div',{},rect(320,250)).add(new Node('a',{href:'/home'}),new Node('a',{href:'/notifications'}));
  const outer=new Node('div',{},rect(320,1280),type==='flex'?'flex':'grid');
  const inner=new Node('div',{},rect(570,1030),type==='flex'?'flex':'grid');
  const main=new Node('main',{},rect(570,600)),feed=new Node('div',{},rect(570,600));
  const tabs=new Node('div',{role:'tablist'},rect(570,600)).add(new Node('span',{role:'tab'},rect(570,50),'block','For you'));
  const post=new Node(type==='plain'?'article':'div',type==='plain'?{}:{role:'article'},rect(570,600)).add(new Node('a',{href:'/foo/status/1'}));
  const side=new Node('aside',{},rect(1170,380),'block','Relevant people');
  if(type==='internal'){main.r=rect(570,1030);inner.add(feed,side);main.add(inner);outer.add(nav,main);}
  else if(type==='flat') {main.add(feed);outer.add(nav,main,side);}
  else {main.add(feed);inner.add(main,side);outer.add(nav,inner);}
  feed.add(tabs,post);
  html.add(body.add(shell.add(outer)));
  const document={documentElement:html,body,querySelector:s=>html.querySelector(s),querySelectorAll:s=>html.querySelectorAll(s)};
  const location={pathname:'/home'};
  const context=vm.createContext({document,location,window:{innerWidth:1920},settings:{adaptiveWidth:true,hideRightSidebar:false,compactSidebars:true},
    getComputedStyle:n=>n.css,isVisibleElement:n=>n.css.display!=='none',normalizedText:n=>n.textContent.toLowerCase(),
    tabLabel:n=>n.textContent,OWN_UI:'#cleanbird-settings',TWEET:':is(article[data-testid="tweet"], [role="article"])',columnDiscovery:{},responsiveLayoutSignature:'',
    getNavigationRoot:()=>nav});
  vm.runInContext(code,context);
  const run=()=>{vm.runInContext('discoverColumns(); updateResponsiveLayout()',context);return context.columnDiscovery};
  return {run,location,context,main,feed,post,side,nav,inner,outer,html,shell};
}
for(const type of ['grid','flex','flat','plain']){
  const x=fixture(type);
  if(type==='plain')x.location.pathname='/foo/status/1';
  let d=x.run();
  assert.equal(d.method,'semantic outer grid',type);
  assert.equal(d.sidebar,x.side,type);
  assert.equal(d.grid,type==='flat'?x.outer:x.inner,type);
  assert.equal(x.outer.getAttribute('data-cleanbird-grid'),type==='flat'?'flat':'outer',type);
  assert.equal(x.nav.getAttribute('data-cleanbird-grid-slot'),'nav',type);
  assert.equal(x.side.getAttribute('data-cleanbird-grid-slot'),'side',type);
  assert.equal(x.html.hasAttribute('data-cleanbird-layout-ready'),true,type);
  x.location.pathname='/foo/status/1';
  x.side.css.display='none';x.context.settings.hideRightSidebar=true;
  d=x.run();
  assert.equal(d.method,'semantic outer grid',type+' route change');
  assert.equal(d.primary,x.main,type+' post primary');
  assert.equal(d.sidebar,x.side,type+' hidden sidebar');
  console.log('PASS',type,'layout + route change/hidden sidebar');
}
const y=fixture('internal');y.location.pathname='/foo/status/1';
const result=y.run();
assert.equal(result.method,'semantic side-by-side columns');
assert.equal(result.primary,y.feed);assert.equal(result.sidebar,y.side);
console.log('PASS internal sidebar fallback');
assert(src.includes('overscroll-behavior-y: contain !important;'));
assert(src.includes('position: sticky !important;'));
console.log('PASS retained independent-scroll CSS');
