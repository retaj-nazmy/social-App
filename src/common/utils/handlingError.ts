import express from "express"
import type { NextFunction, Request, Response } from 'express';
import { IError } from "../interface/error.interface";




export const globalHandlingError = (err: IError, req:Request, res:Response, next:NextFunction) => {
    const status = err.status || 500
    const cause = err.cause
    res.status(status).json({message : err.message, cause : err.cause, stack : err.stack})
}