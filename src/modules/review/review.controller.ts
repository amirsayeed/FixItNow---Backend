import { NextFunction, Request, Response } from "express";
import { FieldErrors, isNonEmptyString, throwIfInvalid } from "../../utils/validation.js";
import { reviewService } from "./review.service.js";

const createReview = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const {bookingId, rating, comment} = req.body ?? {};
        const errors: FieldErrors = {};

        if(!isNonEmptyString(bookingId)){
            errors.bookingId = "Booking Id is required";
        }

        if(!Number.isInteger(rating)|| rating < 1 || rating > 5) {
            errors.rating = "Rating must be a whole number from 1 to 5";
        }

        if(comment !== undefined && typeof comment !== "string"){
            errors.comment = "Comment must be a string";
        }

        throwIfInvalid(errors);

        const review  = await reviewService.createReview(req.user!.id, {
            bookingId, rating, comment
        })

        res.status(201).json({
            success: true,
            message: "Review created successfully",
            data: review
        })
    } catch (error) {
        next(error);
    }
}

export const reviewController = {
    createReview
}