let http = require("http");
let express = require("express");
let colors = require("colors");
let bodyParser = require("body-parser");
let mongodb = require("mongodb");
const console = require ("console");

let app = express();
app.use(express.static("./Public"));
app.use(bodyParser.urlencoded({extended: false }))
app.use(bodyParser.json())
app.set('view engine', 'ejs');
app.set('views', './views');


let server = http.createServer(app);
server.listen(80);

console.log("Servidor rodando...".rainbow);

const MongoClient = mongodb.MongoClient;
const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri, {useNewUrlParser: true});

let dbo = client.db("LAB9");
let usuarios = dbo.collection("posts");

///////////////////////////////

app.get("/cadastrar", function(req, res){
    let dbo = client.db("LAB8");
    let usuarios = dbo.collection("usuarios");

    var data = {
        nome: req.query.nome,
        email: req.query.email,
        senha: req.query.senha
    };
    usuarios.insertOne(data, function (err) {
      if (err) {
        console.log(err);
        res.render('resposta_usuario.ejs', {resposta: "Erro ao cadastrar usuário!"})
      } else {
          res.render('resposta_usuario.ejs', {resposta: "Usuário cadastrado com sucesso!"})        
      };
    });
  });


  app.post("/login", function(req, res){
    let dbo = client.db("LAB8");
    let usuarios = dbo.collection("usuarios");

    let db_email = req.body.email;
    let db_senha = req.body.senha;

    let data = {email: db_email, senha: db_senha};

    usuarios.find(data).toArray(function(err, items){
      if (err) {
        res.render('resposta.ejs', {status: "Erro!"})
      } else if(items.length == 0) {
          res.render('resposta.ejs', {status: "Usuário ou senha não encontrado!"})
      } else {
          res.render('resposta.ejs', {status: "Usuário logado com sucesso!"})
      }
    })
  });

//////////////////////////////

app.get("/blog", function(req, res){
    let itens = [];
    let data = {};
    let posts = dbo.collection("posts");
    posts.find(data).toArray(function(err, itens) {
    res.render("blog.ejs", {itens});
    });
});

app.get("/criar", function(req, res){
    res.redirect("/LAB9/criar_post.html");
});

app.get("/cadastrar_post", function(req, res){
    let titulo = req.query.titulo;
    let resumo = req.query.resumo;
    let conteudo = req.query.conteudo;

    let data = {db_titulo: titulo, db_resumo: resumo, db_conteudo: conteudo};
    let posts = dbo.collection("posts");

    posts.insertOne(data, function(err) {
      if (err) {
        console.log(err);
        res.render('resposta_usuario.ejs', {resposta: "Erro ao cadastrar post!"})
      } else {
            let data = {} // em branco pq quero pegar tudo
            posts.find(data).toArray(function(err, itens) {
            res.render('blog.ejs', {itens});        
        });
      };
    });
  });