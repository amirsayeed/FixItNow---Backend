export interface CreateReviewInput {
    bookingId: string;
    rating: number;
    comment?: string;
}