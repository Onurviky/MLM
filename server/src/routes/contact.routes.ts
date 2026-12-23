import { Router } from "express";
import * as contactController from "../controllers/contact.controller";
import { asyncHandler } from "../utils/asyncHandler";

export const contactRouter = Router();

contactRouter.post("/", asyncHandler(contactController.sendContact));
