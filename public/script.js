/**************** LOGIN ****************/
function signup(){
  let u=document.getElementById("newUser").value;
  let p=document.getElementById("newPass").value;

  if(!u||!p){ alert("Fill all fields"); return; }

  localStorage.setItem("user",u);
  localStorage.setItem("pass",p);
  alert("Account created!");
  window.location="index.html";
}

function login(){
  let u=document.getElementById("user").value;
  let p=document.getElementById("pass").value;

  if(u===localStorage.getItem("user") &&
     p===localStorage.getItem("pass")){
     
     localStorage.setItem("currentUser", u);
     window.location="dashboard.html";
  }else{
     alert("Wrong credentials");
  }
}

/**************** DARK MODE ****************/
function toggleDark(){
  document.body.classList.toggle("dark");

  if(document.body.classList.contains("dark")){
    localStorage.setItem("mode","dark");
  }else{
    localStorage.setItem("mode","light");
  }
}

function applyDarkMode(){
  if(localStorage.getItem("mode")==="dark"){
    document.body.classList.add("dark");
  }
}

/**************** TASKS ****************/
async function addTask(){
  let input=document.getElementById("taskInput");
  let date=document.getElementById("taskDate");

  if(!input || !input.value) return;

  let username = localStorage.getItem("currentUser");

  await fetch("/addTask", {   // ✅ FIXED
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      text: input.value,
      deadline: date ? date.value : "",
      username
    })
  });

  input.value="";
  if(date) date.value="";

  loadTasks();
  loadDashboard();
}

async function loadTasks(){
  let list=document.getElementById("taskList");
  if(!list) return;

  let username = localStorage.getItem("currentUser");

  let res = await fetch(`/tasks?username=${username}`); // ✅ FIXED
  let tasks = await res.json();

  list.innerHTML="";

  tasks.forEach(t=>{
    let div=document.createElement("div");
    div.className="task";

    div.innerHTML = `
      <div>
        <strong>${t.text}</strong>
        <br><small>Created: ${t.created}</small>
        <br><small>Deadline: ${t.deadline || "none"}</small>
      </div>
    `;

    list.appendChild(div);
  });
}

/**************** NOTES ****************/
async function saveNote(){
  let input=document.getElementById("noteInput");
  if(!input || input.value.trim()==="") return;

  let username = localStorage.getItem("currentUser");

  await fetch("/addNote", {   // ✅ FIXED
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ text: input.value, username })
  });

  input.value="";
  loadNotes();
  loadDashboard();
}

async function loadNotes(){
  let box=document.getElementById("notesBox");
  if(!box) return;

  let username = localStorage.getItem("currentUser");

  let res = await fetch(`/notes?username=${username}`); // ✅ FIXED
  let notes = await res.json();

  box.innerHTML="";

  notes.forEach(n=>{
    let div=document.createElement("div");
    div.className="card";
    div.innerHTML=
      `<small>${n.date}</small>
       <p>${n.text}</p>`;
    box.appendChild(div);
  });
}

/**************** DASHBOARD ****************/
async function loadDashboard(){
  let username = localStorage.getItem("currentUser");

  let tasksRes = await fetch(`/tasks?username=${username}`); // ✅ FIXED
  let tasks = await tasksRes.json();

  let notesRes = await fetch(`/notes?username=${username}`); // ✅ FIXED
  let notes = await notesRes.json();

  let t = document.getElementById("totalTasks");
  let n = document.getElementById("totalNotes");

  if(t) t.textContent = tasks.length;
  if(n) n.textContent = notes.length;
}

/**************** INIT ****************/
window.onload=()=>{
  applyDarkMode();

  loadTasks();
  loadNotes();
  loadDashboard();
}

/**************** TIMER ****************/
let time = 1500;
let timerInterval = null;

function updateDisplay(){
  let minutes = Math.floor(time / 60);
  let seconds = time % 60;

  document.getElementById("timer").textContent =
    `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
}

function setCustomTime(){
  let input = document.getElementById("customTime").value;

  if(!input || input <= 0){
    alert("Enter valid minutes");
    return;
  }

  time = input * 60;
  updateDisplay();
}

function startTimer(){
  if(timerInterval) return;

  timerInterval = setInterval(()=>{
    if(time > 0){
      time--;
      updateDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Time's up!");
    }
  }, 1000);
}

function pauseTimer(){
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer(){
  clearInterval(timerInterval);
  timerInterval = null;
  time = 1500;
  updateDisplay();
}

updateDisplay();