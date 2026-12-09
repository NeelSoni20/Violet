export type ReviewType = {
  _id?: string;
  productId: string;
  productName?: string;
  productSlug?: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  isApproved: boolean;
  verifiedPurchase: boolean;
  createdAt?: string;
  updatedAt?: string;
};
