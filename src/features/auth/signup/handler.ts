import { Request, Response } from 'express'
import { parseOrThrow } from 'shared/utilities/validateSchema.js'
import { userSignupSchema } from '../schema.js'
import { signupService } from './service.js'
import { ERR_INVALID_INPUT } from 'shared/domainerrors/errors.js'

export const signupHandler = async (
    req: Request,
    res: Response
) => {
  await signupService(parseOrThrow(req.body, userSignupSchema))
  return res.status(201).send("user created")
}
