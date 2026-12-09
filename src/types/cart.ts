export type CartItemType = {
  productId: string;
  name: string;
  slug?: string;
  price: number;
  quantity: number;
  image?: string;
  stock?: number;
  variant?: string;
};

export type CartType = {
  _id?: string;
  userId: string;
  items: CartItemType[];
  updatedAt?: string;
};
