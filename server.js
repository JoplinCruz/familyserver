
import express from "express";
import path from "node:path";
import fs from "node:fs";
import multer from "multer";
// import secrets from "./public/data/secrets.json" with { type: "json" };
const __dirname = import.meta.dirname;

/*
const express = require("express");
const path = require("path");
const fs = require("fs");
*/

const port = parseInt(process.env.PORT) || 8080;

const app = express();
app.set("views", path.join(__dirname, "public", "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public", "src")));

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "public", "data"));
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname);
    }
});
const upload = multer({ storage: storage });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function photography(photo) {
    return path.join(
        "imgs",
        "family",
        `${photo}.png`
    );
}

app.get("/", (req, res) => {

    let message;
    let friend;
    let photo;

    try {
        const name = req.query.name;
        const key = req.query.key;
        const secrets = JSON.parse(
            fs.readFileSync(
                path.join(
                    __dirname,
                    "public",
                    "data",
                    "secrets.json"
                ),
                "utf8"
            )
        );
        let user = secrets.filter(user => user.name === name).at(0);
        let code = user.key;

        if (key === code) {
            if (user.secretgender === "male") {
                message = `Oi ${name}! Seu amigo secreto é...`;
            } else {
                message = `Oi ${name}! Sua amiga secreta é...`;
            }
            friend = user.secret.friend;
            photo = photography(user.secret.photo);
        } else {
            message = `${name}, essa chave não é sua...`;
            friend = "";
            photo = photography("danied");
        }

        res.render(
            "index",
            {
                message: message,
                friend: friend,
                photography: photo,
            }
        );

    } catch (error) {
        message = "deseja a todos um...";
        let natal = "Feliz Natal";

        console.error(error.message);
        res.render(
            "index",
            {
                message: message,
                friend: natal,
                photography: photography("family"),

            }
        );

    }
});

app.post("/upload", upload.single("secrets"), (req, res) => {
    const user = JSON.parse(req.body.user);
    const secrets = JSON.parse(req.body.secrets);

    if (user.name !== process.env.USERNAME || user.password !== process.env.PASSWORD) {
        res.json({ message: "server error"});
        return;
    }

    // check if uploaded_secrets is an object array
    if (!Array.isArray(secrets)) {
        res.json({ message: "wrong list type"});
        return;
    }

    // check data content
    for (let friend of secrets) {
        if (!friend.name.match(/\w/g) || typeof friend.secret !== "object") {
            res.json({ message: "wrong list type"});
            return;
        }
    }

    try {
        fs.writeFileSync(path.join(__dirname, "public", "data", "secrets.json"), JSON.stringify(secrets, null, 2));
        res.json({ message: `secrets upload successful` });
    } catch (error) {
        res.json({ message: "server error"});
    }
});

app.listen(port, () => {
    console.log("Server is listening...");
});

export default app;
