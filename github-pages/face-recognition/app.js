const steps=[
 {title:"Start with the image.",eyebrow:"INPUT / IMAGE QUALITY",description:"A camera or uploaded photograph supplies the pixels. Blur, low light, pose, distance, and occlusion can limit what the model can see before recognition begins.",note:"Allow a retry or an alternative when the image is not usable."},
 {title:"Find and align the face.",eyebrow:"DETECT / NORMALIZE",description:"A detector locates the face; landmarks can help normalize its crop and orientation. Alignment makes inputs more consistent, but it cannot restore missing image detail.",note:"Validate detector and alignment quality under real capture conditions."},
 {title:"Turn pixels into a vector.",eyebrow:"MODEL / EMBEDDING",description:"A trained neural network maps the face crop to a compact feature vector. During training, identity examples shape which faces are placed close together in this feature space.",note:"The vector is identity-bearing data and needs protection."},
 {title:"Compare representations.",eyebrow:"MATCH / SIMILARITY",description:"The system compares a probe vector with an enrolled reference or a gallery of references. Verification compares one pair; identification ranks possible candidates across many records.",note:"A similarity score is not a probability unless calibrated for that use."},
 {title:"Apply a rule and respond.",eyebrow:"THRESHOLD / ACTION",description:"A threshold converts a score into accept, reject, candidate, or no-match output. The chosen threshold changes the balance between false matches and false rejections.",note:"For consequential outcomes, require review and corroborating evidence."}
];
const methods={
 deepface:{year:"2014",citation:"REFERENCE [2]",title:"DeepFace",deck:"Alignment and representation, designed together.",description:"DeepFace combined 3-D face alignment with a deep neural network trained to distinguish identities. Its key lesson is that geometric normalization and learned features are both part of the recognition pipeline.",insight:"The image preparation stage can shape recognition performance just as much as the network that follows it."},
 facenet:{year:"2015",citation:"REFERENCE [3]",title:"FaceNet",deck:"Learn the embedding space directly.",description:"FaceNet trained a network to place same-identity images close together and different identities farther apart. Once the vector is learned, comparison, ranking, and clustering can use standard distance methods.",insight:"Triplet selection matters: easy examples teach little, while difficult examples need careful handling."},
 sphereface:{year:"2017",citation:"REFERENCE [6]",title:"SphereFace",deck:"Separate identity classes on a hypersphere.",description:"SphereFace introduced an angular softmax objective that encourages identity features to separate by angle after normalization. It helped establish angular margins as a way to improve class discrimination.",insight:"Training geometry affects how compact and distinguishable learned identity features become."},
 cosface:{year:"2018",citation:"REFERENCE [7]",title:"CosFace",deck:"Add a margin in cosine space.",description:"CosFace normalizes features and class weights, then applies an additive cosine margin to the target class. The objective aims to increase the separation between identity classes.",insight:"Its training loss shapes the embedding; an operational system still needs a separately chosen threshold."},
 arcface:{year:"2019",citation:"REFERENCE [8]",title:"ArcFace",deck:"Use an angular margin with a geometric interpretation.",description:"ArcFace adds a margin to the angle between a feature and its target class weight. The authors describe this as a geodesic margin on the normalized feature hypersphere.",insight:"A clear training objective does not remove the need for local testing, calibration, and governance."}
};
const stepButtons=Array.from(document.querySelectorAll(".pipeline-step"));
const stepPanel=document.getElementById("step-panel");
stepButtons.forEach(function(button){button.addEventListener("click",function(){
 const item=steps[Number(button.dataset.step)];
 stepButtons.forEach(function(entry){const active=entry===button;entry.classList.toggle("is-active",active);entry.setAttribute("aria-selected",String(active));});
 stepPanel.setAttribute("aria-labelledby",button.id);stepPanel.classList.remove("fade-change");void stepPanel.offsetWidth;stepPanel.classList.add("fade-change");
 document.querySelector(".detail-eyebrow").textContent=item.eyebrow;document.getElementById("step-title").textContent=item.title;document.getElementById("step-description").textContent=item.description;document.getElementById("step-note").textContent=item.note;document.querySelector(".detail-index").textContent=String(Number(button.dataset.step)+1).padStart(2,"0");
});});
const methodButtons=Array.from(document.querySelectorAll(".method-tab"));
const methodPanel=document.getElementById("method-panel");
methodButtons.forEach(function(button){button.addEventListener("click",function(){
 const method=methods[button.dataset.method];
 methodButtons.forEach(function(entry){const active=entry===button;entry.classList.toggle("is-active",active);entry.setAttribute("aria-selected",String(active));});
 methodPanel.setAttribute("aria-labelledby",button.id);methodPanel.classList.remove("fade-change");void methodPanel.offsetWidth;methodPanel.classList.add("fade-change");
 document.getElementById("method-year").textContent=method.year;document.getElementById("method-citation").textContent=method.citation;document.getElementById("method-title").textContent=method.title;document.getElementById("method-deck").textContent=method.deck;document.getElementById("method-description").textContent=method.description;document.getElementById("method-insight").textContent=method.insight;
});});
let activeTask="verification";
const taskCopy={
 verification:{names:["FMR","FNMR"],descriptions:["False match rate","False non-match rate"],note:"A claimed identity is compared with one enrolled reference. The threshold trades false accepts against false rejections."},
 identification:{names:["FPIR","FNIR"],descriptions:["False positive identification rate","False negative identification rate"],note:"A probe is searched against a gallery. Gallery size, candidate ranking, and a no-match option all affect the result."}
};
document.querySelectorAll(".task-button").forEach(function(button){button.addEventListener("click",function(){
 activeTask=button.dataset.task;
 document.querySelectorAll(".task-button").forEach(function(entry){const active=entry===button;entry.classList.toggle("is-active",active);entry.setAttribute("aria-pressed",String(active));});
 updateThreshold();
});});
const slider=document.getElementById("threshold");
function updateThreshold(){
 const value=Number(slider.value);slider.style.setProperty("--fill",value+"%");
 const state=value<34?"Looser threshold":value<68?"Mid-range threshold":"Stricter threshold";
 const extra=value<34?" More scores pass, which can reduce genuine-user rejections while allowing more impostor comparisons through.":value<68?" The operating point still involves a trade-off; actual errors depend on the model, images, and task.":" Fewer scores pass, which can reduce false matches while increasing the chance of rejecting a genuine user.";
 document.getElementById("threshold-name").textContent=state;document.getElementById("threshold-explainer").textContent=taskCopy[activeTask].note+extra;
 document.getElementById("metric-one-name").textContent=taskCopy[activeTask].names[0];document.getElementById("metric-one-desc").textContent=taskCopy[activeTask].descriptions[0];document.getElementById("metric-two-name").textContent=taskCopy[activeTask].names[1];document.getElementById("metric-two-desc").textContent=taskCopy[activeTask].descriptions[1];
}
slider.addEventListener("input",updateThreshold);updateThreshold();
const checks=Array.from(document.querySelectorAll(".check-card input"));
function updateChecklist(){const done=checks.filter(function(input){return input.checked;}).length;document.getElementById("check-count").textContent=done+" of "+checks.length+" considered";document.getElementById("check-progress-fill").style.width=(done/checks.length*100)+"%";}
checks.forEach(function(input){input.addEventListener("change",updateChecklist);});
const navToggle=document.getElementById("nav-toggle");const nav=document.getElementById("site-nav");
navToggle.addEventListener("click",function(){const open=navToggle.getAttribute("aria-expanded")!=="true";navToggle.setAttribute("aria-expanded",String(open));navToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");nav.classList.toggle("is-open",open);});
nav.querySelectorAll("a").forEach(function(link){link.addEventListener("click",function(){nav.classList.remove("is-open");navToggle.setAttribute("aria-expanded","false");navToggle.setAttribute("aria-label","Open navigation");});});
const progress=document.getElementById("reading-progress");
function updateReadingProgress(){const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+"%";}
window.addEventListener("scroll",updateReadingProgress,{passive:true});window.addEventListener("resize",updateReadingProgress);updateReadingProgress();
const revealItems=document.querySelectorAll("[data-reveal]");
if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){const revealObserver=new IntersectionObserver(function(entries,observer){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}});},{threshold:.12});revealItems.forEach(function(item){revealObserver.observe(item);});}else{revealItems.forEach(function(item){item.classList.add("is-visible");});}
const sections=Array.from(document.querySelectorAll("main section[id]"));const navLinks=Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
if("IntersectionObserver" in window){const navObserver=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){navLinks.forEach(function(link){link.classList.toggle("is-current",link.getAttribute("href")==="#"+entry.target.id);});}});},{rootMargin:"-25% 0px -65% 0px"});sections.forEach(function(section){navObserver.observe(section);});}

