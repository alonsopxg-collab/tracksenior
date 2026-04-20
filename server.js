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

const users = [
  { email: "enf@clinica.com", password: "123", name: "Maria", role: "ENFERMEIRA" },
  { email: "cuidador@clinica.com", password: "123", name: "João", role: "CUIDADOR" }
];

const patients = [
  { name: "Sr João", meds: ["Dipirona", "Insulina"] },
  { name: "Dona Maria", meds: ["Paracetamol"] }
];

// LOGIN
app.get("/", (req, res) => {
  res.send(`
    <h2>SeniorTrack - Login</h2>
    <form method="POST" action="/login">
      <input name="email" placeholder="Email"><br><br>
      <input name="password" type="password" placeholder="Senha"><br><br>
      <button>Entrar</button>
    </form>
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
    <h2>SeniorTrack</h2>
    <p><b>${u.name}</b> (${u.role})</p>

    <a href="/patients">Pacientes</a> | 
    <a href="/history">Histórico</a> | 
    <a href="/logout">Sair</a>

    <h3>Registro</h3>

    <form method="POST" action="/log">

      <select name="patient">
        ${patients.map(p => `<option>${p.name}</option>`).join("")}
      </select><br><br>

      <select name="type" onchange="show(this.value)">
        <option value="">Tipo</option>
        <option value="ALIMENTAÇÃO">Alimentação</option>
        <option value="MEDICAÇÃO">Medicação</option>
        <option value="INTERCORRÊNCIA">Intercorrência</option>
      </select><br><br>

      <div id="med" style="display:none;">
        <select name="medication">
          ${patients[0].meds.map(m => `<option>${m}</option>`).join("")}
        </select><br>
        <textarea name="obsMed" placeholder="Obs medicação"></textarea>
      </div>

      <div id="ali" style="display:none;">
        <select name="alimentacao">
          <option>Recusa total</option>
          <option>Aceitação parcial</option>
          <option>Recusa mínima</option>
          <option>Aceitação total</option>
        </select><br>
        <textarea name="obsAli" placeholder="Obs alimentação"></textarea>
      </div>

      <div id="int" style="display:none;">
        <textarea name="obsInt" placeholder="Obs intercorrência"></textarea>
      </div>

      <button>Salvar</button>
    </form>

    <script>
      function show(t){
        document.getElementById("med").style.display = t==="MEDICAÇÃO"?"block":"none";
        document.getElementById("ali").style.display = t==="ALIMENTAÇÃO"?"block":"none";
        document.getElementById("int").style.display = t==="INTERCORRÊNCIA"?"block":"none";
      }
    </script>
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
    medication: req.body.medication || null,
    alimentacao: req.body.alimentacao || null,
    obsMed: req.body.obsMed || null,
    obsAli: req.body.obsAli || null,
    obsInt: req.body.obsInt || null,
    date: new Date()
  });

  res.redirect("/dashboard");
});

// LISTA PACIENTES
app.get("/patients", (req, res) => {
  res.send(`
    <h2>Pacientes</h2>
    <a href="/dashboard">Voltar</a><br><br>

    ${patients.map(p => `
      <a href="/patient/${encodeURIComponent(p.name)}">${p.name}</a><br>
    `).join("")}
  `);
});

// HISTÓRICO (LISTA)
app.get("/history", (req, res) => {
  res.send(`
    <h2>Histórico</h2>
    <a href="/dashboard">Voltar</a><br><br>

    ${patients.map(p => `
      <a href="/patient/${encodeURIComponent(p.name)}">${p.name}</a><br>
    `).join("")}
  `);
});

// HISTÓRICO DO PACIENTE
app.get("/patient/:name", (req, res) => {
  const name = decodeURIComponent(req.params.name);
  const data = logs
    .filter(l => l.patient === name)
    .sort((a, b) => b.date - a.date);

  res.send(`
    <h2>Histórico - ${name}</h2>
    <a href="/history">Voltar</a><br><br>

    ${data.map(l => `
      <p>
        ${l.date.toLocaleString()} - ${l.user} (${l.role}) - ${l.type}
        ${l.medication ? " | Med: " + l.medication : ""}
        ${l.alimentacao ? " | Alimentação: " + l.alimentacao : ""}
        ${l.obsMed ? " | ObsMed: " + l.obsMed : ""}
        ${l.obsAli ? " | ObsAli: " + l.obsAli : ""}
        ${l.obsInt ? " | ObsInt: " + l.obsInt : ""}
      </p>
    `).join("")}

    ${data.length === 0 ? "<p>Nenhum registro ainda.</p>" : ""}
  `);
});

// LOGOUT
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// PORTA (IMPORTANTE PRO RENDER)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("SeniorTrack rodando 🚀"));