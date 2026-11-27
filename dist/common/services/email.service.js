"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_service_js_1 = require("../../config/env.service.js");
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: env_service_js_1.env.emailUser,
        pass: env_service_js_1.env.appPassword,
    },
});
const sendEmail = ({ to, subject, html, }) => {
    transporter.sendMail({
        from: "sara7a@gmail.com",
        to: to,
        subject: subject,
        html: html,
    });
};
exports.sendEmail = sendEmail;
