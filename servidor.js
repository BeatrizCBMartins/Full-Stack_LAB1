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
app.set('views', './Views');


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


//////////////////////////////////////////////

app.get("/cadastro_lab10", function(req, res) {
  res.render("cadastro_lab10.ejs", { resposta: null });
});

app.post("/cadastrar_usuario_lab10", function(req, res) {
  let dbo = client.db("LAB10");
  let usuarios = dbo.collection("Usuarios");

  var data = {
    Nome: req.body.Nome,
    Login: req.body.Login,
    Senha: req.body.Senha
  };

  usuarios.insertOne(data, function(err) {
    if (err) {
      console.log(err);
      res.render("cadastro_lab10.ejs", { resposta: "Erro ao cadastrar usuário!" });
    } else {
      res.render("cadastro_lab10.ejs", { resposta: "Usuário cadastrado com sucesso!" });
    }
  });
});



app.get("/login_lab10", function(req, res) {
  res.render("login_lab10.ejs", { resposta: null });
});



app.post("/logar_usuario_lab10", function(req, res) {
  let dbo = client.db("LAB10");
  let usuarios = dbo.collection("Usuarios");

  let filtro = {
    Login: req.body.Login,
    Senha: req.body.Senha
  };

  usuarios.find(filtro).toArray(function(err, itens) {
    if (err) {
      console.log(err);
      res.render("login_lab10.ejs", { resposta: "Erro ao fazer login!" });
    } else if (itens.length == 0) {
      res.render("login_lab10.ejs", { resposta: "Usuário ou senha não encontrado!" });
    } else {
      res.render("login_lab10.ejs", { resposta: "Usuário logado com sucesso!" });
    }
  });
});


app.get("/carros", function(req, res) {
    let dbo = client.db("LAB10");
    let carros = dbo.collection("Carros");

  carros.find({}).toArray(function(err, itens) {
    if (err) {
      console.log(err);
      res.render("carros.ejs", { itens: [], aviso: "Erro ao carregar carros!" });
    } else {
      res.render("carros.ejs", { itens: itens, aviso: null });
    }
  });
});


app.post("/vender_carro", async function(req, res) {
    let dbo = client.db("LAB10");
    let carros = dbo.collection("Carros");

  let marca = req.body.Marca;
  let modelo = req.body.Modelo;

  let filtro = { Marca: marca, Modelo: modelo };
  let carro = await carros.findOne(filtro);

  if (!carro) {
    res.render("resposta_carro.ejs", { resposta: "Carro não encontrado!" });
  } else if (Number(carro.Qtde_disponivel) <= 0) {
    res.render("resposta_carro.ejs", { resposta: "Esgotado!" });
  } else {
    let atualizacao = { $inc: { Qtde_disponivel: -1 } };
    const result = await carros.updateOne(filtro, atualizacao);
    console.log(result);
    res.render("resposta_carro.ejs", { resposta: "Carro vendido com sucesso!" });
  }
});


app.get("/gerenciar_carros", function(req, res) {
    let dbo = client.db("LAB10");
    let carros = dbo.collection("Carros");
  carros.find({}).toArray(function(err, itens) {
    if (err) {
      console.log(err);
      res.render("gerenciar_carros.ejs", { itens: [] });
    } else {
      res.render("gerenciar_carros.ejs", { itens: itens });
    }
  });
});


app.post("/cadastrar_carro", function(req, res) {
    let dbo = client.db("LAB10");
    let carros = dbo.collection("Carros");
  var data = {
    Marca: req.body.Marca,
    Modelo: req.body.Modelo,
    Ano: parseInt(req.body.Ano, 10),
    Qtde_disponivel: parseInt(req.body.Qtde_disponivel, 10)
  };

  carros.insertOne(data, function(err) {
    if (err) {
      console.log(err);
      res.render("resposta_carro.ejs", { resposta: "Erro ao cadastrar carro!" });
    } else {
      res.render("resposta_carro.ejs", { resposta: "Carro cadastrado com sucesso!" });
    }
  });
});


app.post("/atualizar_carro", async function(req, res) {
    let dbo = client.db("LAB10");
    let carros = dbo.collection("Carros");
  let filtro = {
    Marca: req.body.Marca,
    Modelo: req.body.Modelo
  };

  let newdata = {
    $set: {
      Ano: parseInt(req.body.Ano, 10),
      Qtde_disponivel: parseInt(req.body.Qtde_disponivel, 10)
    }
  };

  const result = await carros.updateOne(filtro, newdata);
  console.log(result);

  if (result.matchedCount == 0) {
    res.render("resposta_carro.ejs", { resposta: "Carro não encontrado para atualizar!" });
  } else {
    res.render("resposta_carro.ejs", { resposta: "Carro atualizado com sucesso!" });
  }
});


app.post("/remover_carro", async function(req, res) {
    let dbo = client.db("LAB10");
    let carros = dbo.collection("Carros");
  let filtro = {
    Marca: req.body.Marca,
    Modelo: req.body.Modelo
  };

  const result = await carros.deleteOne(filtro);
  console.log(result);

  if (result.deletedCount == 0) {
    res.render("resposta_carro.ejs", { resposta: "Carro não encontrado para remover!" });
  } else {
    res.render("resposta_carro.ejs", { resposta: "Carro removido com sucesso!" });
  }
});