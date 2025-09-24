const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const express = require("express");
const app = express();
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const methodOverride = require("method-override");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "delta_app",
  password: "arjun_45",
});

let randomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

// Home Route
app.get("/", (req, res) => {
  let q = "SELECT count (*) FROM user";
  connection.query(q, (err, result) => {
    if (err) {
      res.send("Error Fetching Database : " + err);
      return;
    }
    let count = result[0]["count (*)"];
    res.render("home.ejs", { count });
  });
});

// Show User
app.get("/user", (req, res) => {
  let q = "SELECT * FROM user";
  connection.query(q, (err, result) => {
    if (err) {
      res.send("Error Fetching Database : " + err);
      return;
    }
    res.render("show.ejs", { result });
  });
});

//Edit User Form
app.get("/user/:id/edit", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;
  connection.query(q, (err, result) => {
    if (err) {
      res.send("Error Fetching Database : " + err);
      return;
    }
    let user = result[0];
    res.render("edit.ejs", { user });
  });
});

//Update User Name
app.patch("/user/:id", (req, res) => {
  let { password: frompass, username: newusername } = req.body;
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) {
      res.send("Error Fetching Database : " + err);
      return;
    }
    let user = result[0];
    if (user.password != frompass) {
      res.send("Wrong Password ...!   Place Enter Correct Password");
      return;
    } else {
      console.log(newusername);
      let q2 = `UPDATE user SET username='${newusername}' WHERE id='${id}'`;
      connection.query(q2, (err, result) => {
        if (err) {
          res.send("Error Fetching Database : " + err);
          return;
        }
        res.redirect("/user");
      });
    }
  });
});

app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;
  connection.query(q, (err, result) => {
    if (err) {
      res.send("Error Fetching Database : " + err);
      return;
    }
    let user = result[0];
    res.render("delete.ejs", { user });
  });
});

app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password: formpass } = req.body;

  let q = `SELECT * FROM user WHERE id='${id}'`;
  connection.query(q, (err, result) => {
    if (err) {
      console.error("Error Facthing In Database :" + err);
      return;
    }
    let user = result[0];
    if (user.password != formpass) {
      res.send("Wrong Password ...! place Enater Correct Password");
      return;
    } else {
      let q2 = `DELETE  FROM user WHERE id='${id}'`;
      connection.query(q2, (err, result) => {
        if (err) {
          console.error("Error Feacthing in Databases :" + err);
          return;
        }
        res.redirect("/user");
      });
    }
  });
});

app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});
app.post("/user/new", (req, res) => {
  let { password, username, email } = req.body;
  let id = uuidv4();
  let data = [id, username, email, password];

  let q = `INSERT INTO user (id,username,email,password ) VALUES (?,?,?,?)`;
  connection.query(q, data, (err, result) => {
    if (err) {
      console.error("Error fetching databases:", err);
      return;
    }
    //console.log("Databse:", result);
    res.redirect("/user");
  });
});
app.listen("8080", () => {
  console.log("App is listen port 8080");
});

// Adding new data to Arrey And Send this Arrey To Database
// let data = [];
// for (i = 1; i <= 100; i++) {
//   data.push(randomUser());
// }

//Inserting New Data
// let q = "INSERT INTO user (id,username,email,password) VALUES ?";

// connection.query(q, [data], (err, result) => {
//   if (err) {
//     console.error("Error fetching databases:", err);
//     return;
//   }
//   console.log("Databases:", result);
// });
// //
// connection.end();
