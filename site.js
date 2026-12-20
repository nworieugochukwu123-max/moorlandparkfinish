(()=>{const $$=s=>[...document.querySelectorAll(s)],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
document.documentElement.classList.add("js");
let n=0;$$(".line").forEach(l=>{[...l.dataset.t].forEach(c=>{const s=document.createElement("span");s.className="ch";s.style.setProperty("--i",n++);s.textContent=c===" "?"\u00a0":c;l.append(s)});l.setAttribute("aria-hidden","true")});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
$$(".rv").forEach((e,i)=>{e.style.setProperty("--d",i%4);io.observe(e)});
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);
  const el=e.target,end=+el.dataset.n,dec=el.dataset.n.includes(".")?2:0,t0=performance.now();
  (function f(t){const p=cl((t-t0)/1400);el.textContent="\u00a3"+(end*(1-Math.pow(1-p,3))).toFixed(dec);if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
$$("[data-n]").forEach(e=>cio.observe(e));
const bar=$$(".bar")[0],steps=$$(".steps"),dls=$$(".dl");let tk=0;
function scenes(){const vh=innerHeight,vw=innerWidth;
  bar.style.transform="scaleX("+cl(scrollY/(document.documentElement.scrollHeight-vh))+")";
  steps.forEach(s=>{const r=s.getBoundingClientRect();s.style.setProperty("--p",cl((vh*.7-r.top)/r.height))});
  dls.forEach(l=>{const r=l.getBoundingClientRect(),p=cl((vh-r.top)/(vh+r.height));
    l.style.transform="translate3d("+(p-.5)*vw*.45*l.dataset.d+"px,0,0)";
    l.style.setProperty("--f",cl((p-.3)/.4)*100+"%")})}
addEventListener("scroll",()=>{if(!tk){tk=1;requestAnimationFrame(()=>{tk=0;scenes()})}},{passive:true});
addEventListener("resize",scenes);scenes();
})();
