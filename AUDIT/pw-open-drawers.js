// Test hook (node --require): the regression tests were written when every part lay in one open drawer.
// Since v40 the parts sit in closed drawers by kind; this opens them all in every page the tests make
// (window.__qsorDrw), so the old tests still find each part. p6/tdrw.js runs without it and tests the drawers themselves.
const pw=require(require.resolve('playwright',{paths:[__dirname+'/..']}));
const init=()=>{window.__qsorDrw={'*':true}};// a page global, not localStorage: many tests use setContent (about:blank has no storage)
const wrap=b=>{const np=b.newPage.bind(b),nc=b.newContext.bind(b);
 b.newPage=async(...a)=>{const p=await np(...a);await p.addInitScript(init);return p};
 b.newContext=async(...a)=>{const c=await nc(...a);await c.addInitScript(init);return c};return b};
const L=pw.chromium.launch.bind(pw.chromium);pw.chromium.launch=async(...a)=>wrap(await L(...a));
