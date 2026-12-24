import { AppError } from "../../errors/AppError.js";
import { prisma } from "../../lib/prisma.js"
import { CreateReviewInput } from "./review.interface.js"

const createReview = async (customerId: string, input: CreateReviewInput) =>{
    const booking = await prisma.booking.findFirst({
        where: {
            id: input.bookingId,
            customerId
        },
        select: {
            id: true,
            status: true,
            technicianId: true,
            review: {
                select: {
                    id: true
                }
            }
        }
    });

    if(!booking) {
        throw new AppError(404, "Booking not found");
    }

    if(booking.status !== "COMPLETED"){
        throw new AppError(404, "You can review a booking only after it is completed");
    }

    if(booking.review) {
        throw new AppError(409, "This booking has already been reviewed");
    }

    return prisma.$transaction(async (tx) =>{
        const review = await tx.review.create({
            data: {
                bookingId: booking.id,
                customerId,
                technicianId: booking.technicianId,
                rating: input.rating,
                comment: input.comment?.trim()
            },
            select: {
                id: true,
                bookingId: true,
                rating: true,
                comment: true,
                createdAt: true
            }
        });

        const stats = await tx.review.aggregate({
            where: {
                technicianId: booking.technicianId
            },
            _avg: {rating: true}
        });

        await tx.technicianProfile.update({
            where: {id: booking.technicianId},
            data: {averageRating: stats._avg.rating ?? 0},
        });

        return review;
    })
}

export const reviewService = {
    createReview
}