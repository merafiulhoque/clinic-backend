
import { Request, Response, NextFunction } from "express";
import { Prisma } from "generated/prisma/client.js";
import jwt from "jsonwebtoken";
import { ERR_CODE_ACCESS_TOKEN_EXPIRED } from "shared/domainerrors/errors.js";


export class AppError extends Error{
    constructor(public statusCode: number, message: string, public code?: string){
        super(message)
        this.name = "AppError"
    }
}

export const errorHandler = (
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
  if (err instanceof AppError){
    return res.status(err.statusCode).json(
      err.code ? { error: err.message, code: err.code } : {error: err.message}
    )
  }

  if (err instanceof jwt.TokenExpiredError) {
    return res.status(401).send({ error: "access token expired", code: ERR_CODE_ACCESS_TOKEN_EXPIRED })
  }

  if (
    err instanceof jwt.JsonWebTokenError ||
    err instanceof jwt.NotBeforeError
  ){
    return res.status(401).json({error: "unauthorized"})
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {

    if (err.code === "P2002"){
      return res.status(409).json({error: "record already exists"})
    }
    if (err.code === "P2025"){
      return res.status(404).json({error: "record not found"})
    }
  }
  console.log(err)
  return res.status(500).json({error: "Internal Server Error"})

}
