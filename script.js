const $ = (id) => document.getElementById(id);
const views = ["homeView","flowView","resultView","progressView"];
const thoughts = [
  "You can make progress without having the whole picture.",
  "A small beginning is still a beginning.",
  "You are allowed to take this one thing at a time.",
  "Clarity often comes after you take the first step.",
  "You don't need a perfect plan. You need a place to start.",
  "Rest is not the same as giving up."
];
let currentStep = 0;
let answers = {category:"", problem:"", obstacle:"", readiness:""};
let suggestedAction = "";
let saved = JSON.parse(localStorage.getItem("unstuckSteps") || "[]");

function showView(id){
  views.forEach(v => $(v).classList.toggle("hidden", v !== id));
  window.scrollTo({top:0,behavior:"smooth"});
}
function updateCounts(){
  $("homeCount").textContent = saved.length;
  $("headerCount").textContent = saved.length;
  $("progressTotal").textContent = saved.length;
  $("homeProgressBar").style.width = `${Math.min(saved.length * 10,100)}%`;
}
function openFlow(category=""){
  answers = {category,problem:"",obstacle:"",readiness:""};
  currentStep = 0;
  renderQuestion();
  showView("flowView");
}
function renderQuestion(){
  const titles = ["What's making you feel stuck?","What's getting in the way?","What feels like a realistic first move?"];
  const descriptions = [
    "It doesn't have to sound perfect. Just tell us what's going on.",
    "Choose the one that feels closest. There are no wrong answers.",
    "Let's keep it small. What feels possible for you right now?"
  ];
  $("stepIndicator").textContent = `STEP ${currentStep+1} OF 3`;
  $("flowBar").style.width = `${((currentStep+1)/3)*100}%`;
  $("flowKicker").textContent = currentStep===0 ? (answers.category || "LET'S START HERE").toUpperCase() : currentStep===1 ? "A LITTLE CLARITY" : "KEEP IT REALISTIC";
  $("questionTitle").textContent = titles[currentStep];
  $("questionDescription").textContent = descriptions[currentStep];
  if(currentStep===0){
    $("questionArea").innerHTML = `<textarea class="question-input" id="problemInput" maxlength="500" placeholder="For example: I have an idea for a business, but I keep putting off the first step..."></textarea>`;
    $("problemInput").value = answers.problem;
    $("problemInput").focus();
  } else if(currentStep===1){
    const opts = ["I don't know where to begin","I'm worried I'll get it wrong","I have too much going on","I keep overthinking it","I don't have the resources yet","Something else"];
    $("questionArea").innerHTML = `<div class="choice-list">${opts.map((o,i)=>`<label class="choice-option"><input type="radio" name="obstacle" value="${o}" ${answers.obstacle===o?"checked":""}><span>${o}</span></label>`).join("")}</div>`;
  } else {
    const opts = ["I can give it 10 minutes today","I can ask someone for help","I can break it into a smaller task","I need a little time to think first"];
    $("questionArea").innerHTML = `<div class="choice-list">${opts.map(o=>`<label class="choice-option"><input type="radio" name="readiness" value="${o}" ${answers.readiness===o?"checked":""}><span>${o}</span></label>`).join("")}</div>`;
  }
}
function collectAnswer(){
  if(currentStep===0){
    const val = $("problemInput").value.trim();
    if(val.length<5){toast("Add a little more detail so we can help.");return false;}
    answers.problem=val;
  } else if(currentStep===1){
    const el=document.querySelector('input[name="obstacle"]:checked');
    if(!el){toast("Choose the answer that feels closest.");return false;}
    answers.obstacle=el.value;
  } else {
    const el=document.querySelector('input[name="readiness"]:checked');
    if(!el){toast("Choose what feels realistic for you.");return false;}
    answers.readiness=el.value;
  }
  return true;
}
function makePlan(){
  const plans = {
    "I don't know where to begin":["Choose the smallest visible part of the problem.","Write down just the very first task. Ignore the rest for now."],
    "I'm worried I'll get it wrong":["Make a rough first attempt, not a perfect final version.","Give yourself 10 minutes to try. You can improve it later."],
    "I have too much going on":["Choose one thing that matters most today.","Write down everything competing for your attention, then circle one priority."],
    "I keep overthinking it":["Replace one more round of thinking with one tiny experiment.","Take one action that helps you learn something instead of trying to predict everything."],
    "I don't have the resources yet":["List what you already have access to.","Identify one free or low-cost way to make a start with what you have."],
    "Something else":["Describe the next part you can influence.","Focus on one small part you can control today."]
  };
  const plan=plans[answers.obstacle] || plans["Something else"];
  suggestedAction=plan[0];
  $("resultProblem").textContent=answers.problem;
  $("resultInsight").textContent=`It sounds like "${answers.obstacle.toLowerCase()}" is part of what is making this difficult. That doesn't mean you can't move forward. It gives you a place to begin.`;
  $("resultAction").textContent=plan[0];
  $("resultDetail").textContent=plan[1] + (answers.readiness==="I can ask someone for help" ? " Consider sending one short message to someone who could help." : answers.readiness==="I need a little time to think first" ? " Set a time to come back to this, so it doesn't disappear into the background." : "");
  $("completeCheck").checked=false;
  showView("resultView");
}
function saveProgress(){
  if(!$("completeCheck").checked){toast("Tick the box once you've taken your step.");return;}
  saved.unshift({problem:answers.problem,category:answers.category||"Personal",action:suggestedAction,date:new Date().toISOString()});
  localStorage.setItem("unstuckSteps",JSON.stringify(saved));
  updateCounts();
  toast("Your progress has been saved. Small steps count!");
  setTimeout(()=>showProgress(),700);
}
function showProgress(){
  updateCounts();
  const list=$("historyList");
  if(!saved.length){list.innerHTML='<div class="empty-state">Your saved steps will appear here.<br>Start with one small thing. 🌱</div>';}
  else list.innerHTML=saved.map(item=>`<article class="history-item"><div><strong>${escapeHtml(item.action)}</strong><small>${escapeHtml(item.category)} · ${new Date(item.date).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}</small></div><span class="history-status">✓ COMPLETED</span></article>`).join("");
  showView("progressView");
}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let toastTimer;
function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600);}

$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
$("dailyThought").textContent=thoughts[new Date().getDate()%thoughts.length];
updateCounts();
$("startButton").addEventListener("click",()=>openFlow());
document.querySelectorAll(".category-card").forEach(btn=>btn.addEventListener("click",()=>openFlow(btn.dataset.category)));
$("nextButton").addEventListener("click",()=>{if(!collectAnswer())return;if(currentStep<2){currentStep++;renderQuestion();}else makePlan();});
$("backHome").addEventListener("click",()=>showView("homeView"));
$("brandHome").addEventListener("click",e=>{e.preventDefault();showView("homeView");});
$("progressNav").addEventListener("click",showProgress);
$("viewProgress").addEventListener("click",showProgress);
$("progressHome").addEventListener("click",()=>showView("homeView"));
$("resultHome").addEventListener("click",()=>showView("homeView"));
$("saveStep").addEventListener("click",saveProgress);
$("tryAgain").addEventListener("click",()=>openFlow());
