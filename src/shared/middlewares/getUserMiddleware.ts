import { Request, Response, NextFunction } from "express";
import cfg from "shared/config/env.js";
import { verifyJWT } from "shared/utilities/jwt.js";

export const getUserMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
  const [scheme, token, ...rest] =
    (req.headers.authorization ?? "").split(" ");

  if (
    scheme !== "Bearer" ||
    !token ||
    rest.length > 0
  ) {
    return res.status(401).send({
      error: "unauthorized"
    });
  }

  try {
    const user = await verifyJWT(token, cfg.ACCESS_TOKEN_SECRET!)
    req.accessToken = token
    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}
