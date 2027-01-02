import { Request, Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { userSigninSchema } from "../schema.js"
import { signinService } from "./service.js"


export const signinHandler =async (
    req: Request,
    res: Response
) => {
    const {accessToken, refreshToken} = await signinService(parseOrThrow(req.body, userSigninSchema))
    return res.status(200).json({accessToken, refreshToken})
}
