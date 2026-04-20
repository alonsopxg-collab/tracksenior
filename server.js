const express = require("express");
const session = require("express-session");

const app = express();
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: "seniortrack",
  resave: false,
  saveUninitialized: true
}));

let logs = [];

let patients = [
  { name: "Sr João", meds: ["Dipirona", "Insulina"] },
  { name: "Dona Maria", meds: ["Paracetamol"] }
];

const users = [
  { email: "enf@clinica.com", password: "123", name: "Maria", role: "ENFERMEIRA" },
  { email: "cuidador@clinica.com", password: "123", name: "João", role: "CUIDADOR" }
];

// LOGIN
app.get("/", (req, res) => {
  res.send(`
  <html>
  <head>
    <title>SeniorTrack</title>
    <style>
      body { font-family: Arial; background:#f4f6f9; }
      .box { width:300px; margin:100px auto; background:white; padding:20px; border-radius:10px; box-shadow:0 2px 5px rgba(0,0,0,0.2);}
      input, button { width:100%; padding:10px; margin-top:10px; }
      button { background:#27ae60; color:white; border:none; }
    </style>
  </head>
  <body>
    <div class="box">
      <h2>Login</h2>
      <form method="POST" action="/login">
        <input name="email" placeholder="Email">
        <input name="password" type="password" placeholder="Senha">
        <button>Entrar</button>
      </form>
    </div>
  </body>
  </html>
  `);
});

app.post("/login", (req, res) => {
  const user = users.find(u => u.email === req.body.email && u.password === req.body.password);
  if (!user) return res.send("Login inválido");

  req.session.user = user;
  res.redirect("/dashboard");
});

// DASHBOARD
app.get("/dashboard", (req, res) => {
  const u = req.session.user;
  if (!u) return res.redirect("/");

  res.send(`
  <html>
  <head>
    <title>SeniorTrack</title>
    <style>
      body { font-family: Arial; background:#f4f6f9; margin:0; }
      .header { background:#2c3e50; color:white; padding:15px; display:flex; justify-content:space-between; }
      .container { padding:20px; }
      .card { background:white; padding:20px; border-radius:10px; box-shadow:0 2px 5px rgba(0,0,0,0.1); margin-bottom:20px; }
      input, select, textarea, button { width:100%; padding:10px; margin-top:10px; }
      button { background:#27ae60; color:white; border:none; cursor:pointer; }
      a { margin-right:10px; text-decoration:none; color:#3498db; }
    </style>
  </head>

  <body>

    <div class="header">
      <div><b>SeniorTrack</b></div>
      <div>${u.name} (${u.role})</div>
    </div>

    <div class="container">

      <div class="card">
        <a href="/patients">👥 Pacientes</a>
        <a href="/add-patient">➕ Novo Paciente</a>
        <a href="/history">📋 Histórico</a>
        <a href="/logout">🚪 Sair</a>
      </div>

      <div class="card">
        <h3>Novo Registro</h3>

        <form method="POST" action="/log">

          <select name="patient">
            ${patients.map(p => `<option>${p.name}</option>`).join("")}
          </select>

          <select name="type" onchange="show(this.value)">
            <option value="">Tipo</option>
            <option value="ALIMENTAÇÃO">Alimentação</option>
            <option value="MEDICAÇÃO">Medicação</option>
            <option value="INTERCORRÊNCIA">Intercorrência</option>
          </select>

          <div id="med" style="display:none;">
            <textarea name="obsMed" placeholder="Observação medicação"></textarea>
          </div>

          <div id="ali" style="display:none;">
            <textarea name="obsAli" placeholder="Observação alimentação"></textarea>
          </div>

          <div id="int" style="display:none;">
            <textarea name="obsInt" placeholder="Observação intercorrência"></textarea>
          </div>

          <button>Salvar Registro</button>
        </form>
      </div>

    </div>

    <script>
      function show(t){
        document.getElementById("med").style.display = t==="MEDICAÇÃO"?"block":"none";
        document.getElementById("ali").style.display = t==="ALIMENTAÇÃO"?"block":"none";
        document.getElementById("int").style.display = t==="INTERCORRÊNCIA"?"block":"none";
      }
    </script>

  </body>
  </html>
  `);
});

// SALVAR LOG
app.post("/log", (req, res) => {
  const u = req.session.user;

  logs.push({
    patient: req.body.patient,
    user: u.name,
    role: u.role,
    type: req.body.type,
    obsMed: req.body.obsMed,
    obsAli: req.body.obsAli,
    obsInt: req.body.obsInt,
    date: new Date()
  });

  res.redirect("/dashboard");
});

// NOVO PACIENTE
app.get("/add-patient", (req, res) => {
  res.send(`
    <h2>Novo Paciente</h2>
    <form method="POST">
      <input name="name" placeholder="Nome do paciente">
      <button>Salvar</button>
    </form>
  `);
});

app.post("/add-patient", (req, res) => {
  patients.push({ name: req.body.name, meds: [] });
  res.redirect("/patients");
});

// LISTA PACIENTES
app.get("/patients", (req, res) => {
  res.send(`
    <h2>Pacientes</h2>
    <a href="/dashboard">Voltar</a><br><br>
    ${patients.map(p => `<p>${p.name}</p>`).join("")}
  `);
});

// HISTÓRICO
app.get("/history", (req, res) => {
  res.send(`
    <h2>Histórico</h2>
    <a href="/dashboard">Voltar</a><br><br>
    ${logs.map(l => `<p>${l.patient} - ${l.type} - ${l.user}</p>`).join("")}
  `);
});

// LOGOUT
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("SeniorTrack rodando 🚀"));
