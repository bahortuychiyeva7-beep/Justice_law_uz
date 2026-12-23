const $ = (id) => document.getElementById(id);
let client = null, currentUser = null, quiz = [], secondsLeft = 600, timerHandle = null, submitted = false;

function setStatus(message, isError=false){ $("status").textContent=message; $("status").style.color=isError?"#ff9b9b":"#e7c56b"; }
function readyConfig(){
  if(!window.supabase || !window.SUPABASE_URL || window.SUPABASE_URL.includes("PASTE_") ||
     !window.SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY.includes("PASTE_")) {
    setStatus("Avval config.js fayliga Supabase Project URL va publishable/anon key kiriting.", true);
    return false;
  }
  client=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
  return true;
}
async function refreshUser(){
  const {data:{user}}=await client.auth.getUser(); currentUser=user;
  $("logout").hidden=!user; $("quizPanel").hidden=!user;
  if(user) {setStatus("Tizimga kirdingiz: "+user.email); await loadQuiz(); await loadRanking();}
  else setStatus("Testdan foydalanish uchun tizimga kiring.");
}
async function signup(){
  if(!readyConfig()) return;
  const email=$("email").value.trim(), password=$("password").value;
  if(!email||password.length<6){setStatus("Email kiriting va kamida 6 belgili parol tanlang.",true);return;}
  const {error}=await client.auth.signUp({email,password});
  if(error) setStatus(error.message,true); else setStatus("Ro‘yxatdan o‘tish so‘rovi yuborildi. Email tasdiqlash talab qilinishi mumkin.");
}
async function login(){
  if(!readyConfig()) return;
  const {data,error}=await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  if(error) setStatus(error.message,true); else {currentUser=data.user; await refreshUser();}
}
async function logout(){await client.auth.signOut();currentUser=null;$("quizPanel").hidden=true;setStatus("Tizimdan chiqdingiz.");}
async function loadQuiz(){
  const {data,error}=await client.from("quiz_questions").select("id, question, options").eq("is_published",true).order("created_at").limit(20);
  if(error){setStatus("Savollarni yuklashda xatolik: "+error.message,true);return;}
  quiz=data||[]; submitted=false; $("result").textContent="";
  $("questions").innerHTML="";
  quiz.forEach((q,i)=>{
    const box=document.createElement("div");box.className="question";
    const title=document.createElement("h3");title.textContent=(i+1)+". "+q.question;box.appendChild(title);
    (q.options||[]).forEach((opt,j)=>{
      const label=document.createElement("label");label.className="option";
      const radio=document.createElement("input");radio.type="radio";radio.name="q_"+q.id;radio.value=String(j);
      label.append(radio,document.createTextNode(opt));box.appendChild(label);
    });
    $("questions").appendChild(box);
  });
  if(!quiz.length) $("questions").textContent="Hozircha e’lon qilingan savollar yo‘q.";
  startTimer();
}
function startTimer(){
  clearInterval(timerHandle);secondsLeft=600;updateTimer();
  timerHandle=setInterval(()=>{secondsLeft--;updateTimer();if(secondsLeft<=0)submitQuiz();},1000);
}
function updateTimer(){const m=String(Math.floor(secondsLeft/60)).padStart(2,"0"),s=String(secondsLeft%60).padStart(2,"0");$("timer").textContent=m+":"+s;}
async function submitQuiz(){
  if(submitted||!quiz.length||!currentUser)return;submitted=true;clearInterval(timerHandle);
  const answers={};
  quiz.forEach(q=>{const selected=document.querySelector('input[name="q_'+q.id+'"]:checked');if(selected)answers[q.id]=Number(selected.value);});
  $("submit").disabled=true;
  const {data,error}=await client.rpc("submit_quiz_attempt",{p_answers:answers});
  $("submit").disabled=false;
  if(error){submitted=false;setStatus("Natijani saqlashda xatolik: "+error.message,true);return;}
  $("result").textContent=`Natijangiz: ${data.score} / ${data.total} (${data.percent}%). Natija saqlandi.`;
  await loadRanking();
}
async function loadRanking(){
  if(!client)return;
  const {data,error}=await client.from("public_ranking").select("display_name,score,total,created_at").order("score",{ascending:false}).limit(10);
  if(error){$("ranking").innerHTML="";return;}
  $("ranking").innerHTML="";
  (data||[]).forEach((r,i)=>{const li=document.createElement("li");li.textContent=`${r.display_name}: ${r.score}/${r.total}`;$("ranking").appendChild(li);});
}
$("signup").addEventListener("click",signup);$("login").addEventListener("click",login);$("logout").addEventListener("click",logout);
$("submit").addEventListener("click",submitQuiz);$("refreshRanking").addEventListener("click",loadRanking);
if(readyConfig()) refreshUser();
