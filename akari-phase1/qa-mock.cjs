const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const nodes=new Map();
function node(sel){if(!nodes.has(sel))nodes.set(sel,{hidden:false,innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},insertAdjacentHTML(_,h){this.innerHTML+=h;},addEventListener(){},nextElementSibling:{}});return nodes.get(sel);}
const document={querySelector:node,querySelectorAll:()=>[node('initials-1'),node('initials-2')]};
const stored={};const sessionStorage={getItem:k=>stored[k],setItem:(k,v)=>stored[k]=v};
const context=vm.createContext({document,window:null,location:{hash:'',origin:'https://example.test',pathname:'/'},history:{replaceState(){}},sessionStorage,console,setTimeout,clearTimeout,URL,Date,JSON,Math,FormData:class{},addEventListener(){},scrollTo(){},AKARI_CONFIG:{url:'',publishableKey:''}});
context.window=context;
for(const f of ['academy.js','app.js','phase1.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f});
(async()=>{
assert.equal(node('#landing').hidden,false);
vm.runInContext('authScreen("login")',context);assert.match(node('#authFormArea').innerHTML,/Welcome back/);
vm.runInContext('showLanding();startDemo()',context);assert.match(node('#app').innerHTML,/Good to see you, Aki/);assert.match(node('#app').innerHTML,/Make your next move/);
vm.runInContext('location.hash="#profile";render()',context);assert.match(node('#app').innerHTML,/Languages & proficiency/);assert.match(node('#app').innerHTML,/Explore careers/);
await vm.runInContext('signOut()',context);assert.equal(node('#landing').hidden,false);
vm.runInContext('client={from(){return {select(){return {eq(){return {maybeSingle:async()=>({data:null,error:null})}}}},upsert:async row=>{window.lastWrite=row;return {error:null}}}}}',context);
await vm.runInContext('loadAccount({id:"student-1",email:"test@example.com",user_metadata:{name:"Test Student",year:"1st year",university:"TIU",major:"Business"}})',context);
assert.match(node('#app').innerHTML,/Let’s get to know you, Test/);assert.equal(node('#nav').innerHTML,'');
await vm.runInContext('profile={...profile,field:"Technology",goal:"Internship",location:"Tokyo",skills:"SQL"};onboarded=true;persist()',context);assert.equal(context.lastWrite.user_id,'student-1');assert.equal(context.lastWrite.state.onboarded,true);
vm.runInContext('location.hash="#home";openPortal()',context);assert.match(node('#app').innerHTML,/Good to see you, Test/);assert.match(node('#app').innerHTML,/Explore your options/);assert.equal(node('#syncStatus').textContent,'Saved');
assert.match(vm.runInContext('authError(new Error("Failed to fetch"))',context),/Cannot reach/);
console.log('PASS: landing, auth UI construction, preview, profile expansion, onboarding, user-scoped mock cloud write, year-specific dashboard, connection error message');
})().catch(e=>{console.error(e);process.exit(1)});
