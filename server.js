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
let patients = [];

const users = [
  { email: "enf@clinica.com", password: "123", name: "Maria", role: "ENFERMEIRA" },
  { email: "cuidador@clinica.com", password: "123", name: "João", role: "CUIDADOR" }
];

// 🔥 LAYOUT GLOBAL
function layout(title, content, user) {
  return `
  <html>
  <head>
  <title>${title}</title>

  <style>
  body { margin:0; font-family: Arial; background:#f5f6fa; }

  .sidebar {
    width:220px;
    height:100vh;
    background:#2f3640;
    color:white;
    position:fixed;
    padding:20px;
  }

  .sidebar a {
    display:block;
    color:white;
    text-decoration:none;
    margin:10px 0;
    padding:10px;
    border-radius:6px;
  }

  .sidebar a:hover { background:#353b48; }

  .main {
    margin-left:240px;
    padding:20px;
  }

  .card {
    background:white;
    padding:20px;
    border-radius:10px;
    margin-bottom:20px;
  }

  input, select, textarea, button {
    width:100%;
    margin-top:10px;
    padding:10px;
    border-radius:6px;
    border:1px solid #ccc;
  }

  button {
    background:#0984e3;
    color:white;
    border:none;
  }

  a.link {
    text-decoration:none;
    color:#0984e3;
  }

  </style>
  </head>

  <body>

  <div class="sidebar">
    <h2>SeniorTrack</h2>
    <a href="/dashboard">📝 Novo Registro</a>
    <a href="/patients">👥 Pacientes</a>
    <a href="/add-patient">➕ Novo Paciente</a>
    <a href="/history">📋 Histórico</a>
    <a href="/logout">🚪 Sair</a>
  </div>

  <div class="main">
    ${content}
  </div>

  </body>
  </html>
  `;
}

// LOGIN BONITO
app.get("/", (req, res) => {
  res.send(`
<html>
<head>
<style>
body {
  font-family: Arial;
  background: linear-gradient(135deg, #0984e3, #6c5ce7);
  margin:0;
  height:100vh;
  display:flex;
  align-items:center;
  justify-content:center;
}
.box {
  background:white;
  padding:30px;
  border-radius:12px;
  width:300px;
}
input, button {
  width:100%;
  padding:10px;
  margin-top:10px;
}
button {
  background:#0984e3;
  color:white;
  border:none;
}
</style>
</head>
<body>
<div class="box">
<h2>SeniorTrack</h2>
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

// NOVO REGISTRO
app.get("/dashboard", (req, res) => {
  const u = req.session.user;
  if (!u) return res.redirect("/");

  const content = `
    <div class="card">
      <h2>Novo Registro</h2>

      <form method="POST" action="/log">
        <select name="patient">
          ${patients.map(p => `<option>${p.name}</option>`).join("")}
        </select>

        <select name="type">
          <option>ALIMENTAÇÃO</option>
          <option>MEDICAÇÃO</option>
          <option>INTERCORRÊNCIA</option>
        </select>

        <textarea name="obs" placeholder="Observação"></textarea>

        <button>Salvar</button>
      </form>
    </div>
  `;

  res.send(layout("Novo Registro", content, u));
});

// PACIENTES (COM CLIQUE)
app.get("/patients", (req, res) => {
  const u = req.session.user;
  const search = req.query.search || "";

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const content = `
    <div class="card">
      <h2>Pacientes</h2>

      <form method="GET">
        <input name="search" placeholder="Buscar paciente..." value="${search}">
      </form>

      ${filtered.map(p => `
        <p>
          <a class="link" href="/patient/${encodeURIComponent(p.name)}">
            <b>${p.name}</b>
          </a>
        </p>
      `).join("")}
    </div>
  `;

  res.send(layout("Pacientes", content, u));
});

// FICHA DO PACIENTE
app.get("/patient/:name", (req, res) => {
  const u = req.session.user;
  const name = decodeURIComponent(req.params.name);

  const p = patients.find(p => p.name === name);
  if (!p) return res.send("Paciente não encontrado");

  const content = `
    <div class="card">
      <h2>${p.name}</h2>

      <p><b>Quarto:</b> ${p.room || "-"}</p>
      <p><b>CPF:</b> ${p.cpf || "-"}</p>
      <p><b>RG:</b> ${p.rg || "-"}</p>

      <p><b>Responsável:</b> ${p.responsavel || "-"}</p>
      <p><b>Telefone 1:</b> ${p.tel1 || "-"}</p>
      <p><b>Telefone 2:</b> ${p.tel2 || "-"}</p>
      <p><b>Endereço:</b> ${p.endereco || "-"}</p>

      <p><b>Diagnóstico:</b> ${p.diagnostico || "-"}</p>
      <p><b>Medicações:</b> ${p.medicacoes || "-"}</p>
      <p><b>CRM:</b> ${p.crm || "-"}</p>
    </div>
  `;

  res.send(layout("Paciente", content, u));
});

// NOVO PACIENTE COMPLETO
app.get("/add-patient", (req, res) => {
  const u = req.session.user;

  const content = `
    <div class="card">
      <h2>Novo Paciente</h2>

      <form method="POST">
        <input name="name" placeholder="Nome completo">
        <input name="room" placeholder="Quarto/Leito">
        <input name="cpf" placeholder="CPF">
        <input name="rg" placeholder="RG">

        <input name="responsavel" placeholder="Responsável">
        <input name="tel1" placeholder="Telefone 1">
        <input name="tel2" placeholder="Telefone 2">
        <input name="endereco" placeholder="Endereço do responsável">

        <textarea name="diagnostico" placeholder="Diagnóstico inicial"></textarea>
        <textarea name="medicacoes" placeholder="Medicações"></textarea>
        <input name="crm" placeholder="CRM do médico">

        <button>Salvar</button>
      </form>
    </div>
  `;

  res.send(layout("Novo Paciente", content, u));
});

app.post("/add-patient", (req, res) => {
  patients.push(req.body);
  res.redirect("/patients");
});

// HISTÓRICO COM BUSCA FUNCIONAL
app.get("/history", (req, res) => {
  const u = req.session.user;
  const search = req.query.search || "";

  const filtered = logs.filter(l =>
    l.patient && l.patient.toLowerCase().includes(search.toLowerCase())
  );

  const content = `
    <div class="card">
      <h2>Histórico</h2>

      <form method="GET">
        <input name="search" placeholder="Buscar paciente..." value="${search}">
      </form>

      ${filtered.map(l => `
        <p><b>${l.patient}</b> - ${l.type} <br>${l.obs || ""}</p>
      `).join("")}
    </div>
  `;

  res.send(layout("Histórico", content, u));
});

// SALVAR LOG
app.post("/log", (req, res) => {
  logs.push(req.body);
  res.redirect("/dashboard");
});

// LOGOUT
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor rodando 🚀"));
