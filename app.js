//importar módulo express
 const express = require('express');

 //importar módulo fileupload
 const fileupload = require('express-fileupload'); 

 //importar módulo express-handlebars
 const { engine } = require('express-handlebars');

 //Importar módulo mysql
 const mysql = require('mysql2');

 // File system nativo do node
 const fs = require('fs');

 //App
 const app = express();

 // habilitando o upload de arquivos
 app.use(fileupload());

 //Adicionar Bootstrap
 app.use('/bootstrap', express.static('./node_modules/bootstrap/dist'));

 // Adicionar o CSS
 app.use('/css', express.static('./css'));

 // config do express-handlebars
app.engine('handlebars',engine({
   helpers: {
     // Função auxiliar para verificar igualdade
     condicionalIgualdade: function (parametro1, parametro2, options) {
       return parametro1 === parametro2 ? options.fn(this) : options.inverse(this);
     },

     // Formata a data para o padrão brasileiro (dd/mm/aaaa)
     formatDateBR: function (data) {
       if (!data) return '';

       if (typeof data === 'string') {
         const partes = data.split('-');
         if (partes.length === 3) {
           return `${partes[2]}/${partes[1]}/${partes[0]}`;
         }
       }

       const dataObj = new Date(data);
       if (isNaN(dataObj.getTime())) return data;

       const dia = String(dataObj.getDate()).padStart(2, '0');
       const mes = String(dataObj.getMonth() + 1).padStart(2, '0');
       const ano = dataObj.getFullYear();

       return `${dia}/${mes}/${ano}`;
     },

     // Formata a hora para o padrão brasileiro (hh:mm)
     formatHoraBR: function (hora) {
       if (!hora) return '';
       return hora.substring(0, 5);
     }
   }
 }));
app.set('view engine', 'handlebars');
app.set('views', './views');

// Manipulação de dados via rota
app.use(express.json());
app.use(express.urlencoded({extended:false}));

 //configuração da conexão
 const conexao = mysql.createConnection({
    host:'localhost',
    user:'root',
    password:'root',
    database:'monitoramento_v2'
 });

 //teste de conexão
 conexao.connect(function(erro){
    //se houver falha de conexão ele vai mostrar o motivo da falha
    if(erro) throw erro;
    console.log('Conexão efetuada com sucesso!');
 });

//Rota PRINCIPAL
//req de requisição, pegar algum valor
//res enviar algo
app.get('/', function(req, res){
   //res.render('formulario');  //já realizamos a configuração da pasta views, então ele entende que é da extensão handlebars
   let sql = 'SELECT * FROM tb_amonia';

   //Executar comando SQL
   conexao.query(sql, function(erro, retorno){
      res.render('formulario', {amonia:retorno});
   });
});

//Rota PRINCIPAL contendo situação
app.get('/:situacao', function(req, res){
   //sql
   let sql = 'SELECT * FROM tb_amonia';

   //Executar comando SQL
   conexao.query(sql, function(erro, retorno){
      res.render('formulario', {amonia:retorno, situacao:req.params.situacao});
   });
});

//Rota de cadastro
app.post('/cadastrar', function(req,res){
  try{
      // Obter os dados que serão utilizados para o cadastro
      let idUsuario = 12; // fixo pela urgência
      let valor = req.body.valor;
      let dataRegistro = req.body.data_registro;
      let horaRegistro = req.body.hora_registro;

      // Validações
      if (valor == '' || isNaN(valor) || dataRegistro == '' || horaRegistro == ''){
         res.redirect('/falhaCadastro');
      }else{
         //SQl
         let sql = `INSERT INTO tb_amonia (id_usuario, valor, data_registro, hora_registro) 
                  VALUES (${idUsuario}, ${valor}, '${dataRegistro}', '${horaRegistro}')`;

         //Executar comando sql
         conexao.query(sql, function(erro, retorno){
            // Caso ocorra algum erro
            if(erro) throw erro;
            console.log(retorno);
         });
      }

      res.redirect('/okCadastro');
      
  }catch(erro){
   res.redirect('/falhaCadastro');
  }
});

// Rota para remover amonia
app.get('/remover/:id', function(req, res){
  // Tratamento de exceção
   try{
      // SQL
      let sql = `DELETE FROM tb_amonia WHERE id = ${req.params.id}`;

      // Exec comando sql
      conexao.query(sql, function(erro, retorno){
         if(erro) throw erro;
      });

      res.redirect('/okRemover');
   }catch(erro){
      res.redirect('/falhaRemover');
   }
});

// Rota de redirecionamento para form de alteração
app.get('/formAlterar/:id', function(req, res){
   //sql
   let sql = `SELECT * FROM tb_amonia WHERE id = ${req.params.id}`;

   // exec sql
   conexao.query(sql, function(erro, retorno){
      //falha
      if(erro) throw erro;

      // deu certo
      res.render('formAlterar', {amonia:retorno[0]});
   });
});

//Rota para alterar
app.post('/alterar', function(req, res){
   // Obter os dados do form
   let id = req.body.id;
   let idUsuario = 12; // fixo pela urgência
   let valor = req.body.valor;
   let dataRegistro = req.body.data_registro;
   let horaRegistro = req.body.hora_registro;

   // Validar nome
   if (valor == '' || isNaN(valor) || dataRegistro == '' || horaRegistro == ''){
      res.redirect('/falhaAlterar');
   }else{
 
      // Definir o tipo de alteração
      let sql = `UPDATE tb_amonia SET valor = '${valor}', data_registro = '${dataRegistro}', hora_registro = '${horaRegistro}'
                WHERE id = '${id}'`;

      conexao.query(sql, function(erro, retorno){
         // falha 
         if(erro) throw erro;

      });

      // Redirecionamento
      res.redirect('/okAlterar');
   }
});

//Servidor
app.listen(3030);
