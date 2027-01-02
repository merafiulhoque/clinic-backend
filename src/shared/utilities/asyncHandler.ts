import { Request, Response, NextFunction, RequestHandler } from "express";

export const asyncHandler = <Req extends Request>(
  handler: (
    req: Req,
    res: Response,
    next: NextFunction
  ) => Promise<unknown>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(
      handler(req as Req, res, next)
    ).catch(next);
  };
};
