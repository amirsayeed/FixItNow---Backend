export interface CreateServiceInput {
    categoryId: string;
    title: string;
    description?: string;
    price: number;
}

export interface UpdateServiceInput {
  categoryId?: string;
  title?: string;
  description?: string;
  price?: number;
}
