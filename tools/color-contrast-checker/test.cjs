// Dependency-free regression checks for the actual inline script.
// Run: node tools/color-contrast-checker/test.cjs
// The DOM double tests event wiring and state changes, not browser rendering or assistive technology.
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

function runTests(html) {
  const match=html.match(/<script>([\s\S]*?)<\/script>/);
  if(!match) throw new Error("Inline script not found");
  const tests=[];
  function check(name,condition){if(!condition)throw new Error(name);tests.push(name);}
  function element(value=""){return {value,style:{},attributes:{},children:[],events:{},textContent:"",className:"",setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.events[k]=fn;},replaceChildren(){this.children=[];},append(...nodes){this.children.push(...nodes);}};}
  const elements=Object.fromEntries(["foreground","background","foreground-picker","background-picker","error","results","ratio","preview","colors","swap","reset"].map(id=>[id,element()]));
  elements.foreground.value="#172033";elements.background.value="#FFFFFF";
  const doc={getElementById(id){if(!elements[id])throw new Error("Unexpected id: "+id);return elements[id];},createElement(){return element();}};
  const api=Function("document",match[1]+"\nreturn {normalizeHex,luminance,contrast,render};")(doc);
  const set=(a,b)=>{elements.foreground.value=a;elements.background.value=b;api.render();};
  const ratio=()=>elements.ratio.textContent;
  const result=i=>elements.results.children[i]?.children[1]?.textContent;
  check("No silent input truncation",!/<input[^>]*id="(?:foreground|background)"[^>]*maxlength=/.test(html));
  check("Short hex expands",api.normalizeHex(" #aBc ")==="#AABBCC");
  check("Eight-digit alpha hex rejected",api.normalizeHex("#12345678")===null);
  check("Invalid text rejected",api.normalizeHex("invalid")===null);
  check("Initial results render",elements.results.children.length===5);
  set("#000000","#FFFFFF");check("Black and white ratio",ratio()==="21.00:1");
  check("Black and white passes every threshold",elements.results.children.every(n=>n.children[1].textContent==="Pass"));
  set("#123456","#123456");check("Equal colors ratio",ratio()==="1.00:1");
  check("Equal colors fail every threshold",elements.results.children.every(n=>n.children[1].textContent==="Fail"));
  set("#777777","#FFFFFF");check("Near-threshold AA failure",result(0)==="Fail");
  set("#767676","#FFFFFF");check("Near-threshold AA pass",result(0)==="Pass");
  set("#123456","#ABCDEF");const first=ratio();elements.swap.events.click();check("Swap preserves ratio and swaps fields",first===ratio()&&elements.foreground.value==="#ABCDEF");
  set("#12345678","#FFFFFF");check("Invalid input clears results",ratio()==="—"&&elements.results.children.length===0&&elements.foreground.attributes["aria-invalid"]==="true"&&!!elements.error.textContent);
  elements.reset.events.click();check("Reset restores valid defaults",elements.foreground.value==="#172033"&&elements.background.value==="#FFFFFF"&&elements.error.textContent===""&&elements.results.children.length===5);
  elements["foreground-picker"].value="#000000";elements["foreground-picker"].events.input();check("Picker synchronizes text and ratio",elements.foreground.value==="#000000"&&ratio()==="21.00:1");
  set("#abc","#fff");check("Short hex syncs pickers",elements["foreground-picker"].value==="#aabbcc"&&elements["background-picker"].value==="#ffffff");
  let prevented=false;elements.colors.events.submit({preventDefault(){prevented=true;}});check("Form prevents navigation",prevented);
  return tests;
}

const checks=runTests(readFileSync(join(__dirname,"index.html"),"utf8"));
for(const name of checks) console.log("PASS "+name);
console.log(checks.length+" checks passed");
