import { Request, Response } from "express";
import cfg from "shared/config/env.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { signJWT, verifyJWT } from "shared/utilities/jwt.js";

export const refreshHandler = async (
  req: Request,
  res: Response
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: "Refresh token required",
    });
  }

  const [scheme, refreshToken, ...extra] = authHeader.split(" ");

  if (
    scheme !== "Bearer" ||
    !refreshToken ||
    extra.length > 0
  ) {
    return res.status(401).json({
      error: "Malformed authorization header",
    });
  }

  let claims;
  try {
    claims = await verifyJWT(refreshToken, cfg.REFRESH_TOKEN_SECRET!)
  } catch (err: unknown) {
    if (err instanceof AppError && err.statusCode === 401) {
      return res.status(401).send({error: "session expired"})
    }
    throw err
  }

  const newAccessToken = signJWT(
    claims,
    cfg.ACCESS_TOKEN_SECRET!,
    15 * 60
  );

  return res.status(200).json({
    accessToken: newAccessToken,
  });
};
