import "dotenv/config";
import jwt from "jsonwebtoken";
import fs from "node:fs";

const secret = fs.readFileSync(process.env.ACCESS_TOKEN_SECRET_FILE ?? "", "utf8").trim();
