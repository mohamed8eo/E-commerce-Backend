/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { db } from '../db';
import { cart, cartItem, products } from '../db/schema';
import { User } from '../user/dto/user.model';
import { AddItemDto } from './dto/addItem.dto';

@Injectable()
export class CartService {
  async getOrCreateCart(user: User) {
    const [existingCart] = await db
      .select()
      .from(cart)
      .where(eq(cart.userId, user.id));

    let currentCart;
    if (existingCart) {
      currentCart = existingCart;
    } else {
      // destructure the returned array to get the inserted row
      const [newCart] = await db
        .insert(cart)
        .values({ userId: user.id })
        .returning();
      currentCart = newCart;
    }

    const items = await db
      .select({
        id: cartItem.id,
        quantity: cartItem.quantity,
        product: {
          id: products.id,
          name: products.name,
          description: products.description,
          price: products.price,
        },
      })
      .from(cartItem)
      .innerJoin(products, eq(cartItem.productId, products.id))
      .where(eq(cartItem.cartId, currentCart.id));

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce(
      (sum, it) => sum + it.product.price * it.quantity,
      0,
    );
    return {
      id: currentCart.id,
      userId: currentCart.userId,
      createdAt: currentCart.createdAt,
      items,
      totalItems,
      totalAmount,
    };
  }

  // NOTE: signature changed to (user, addItemDto) to match controller usage
  async addItem(user: User, addItemDto: AddItemDto) {
    const { productId, quantity } = addItemDto;

    // Validate product exists
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId));

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const userCart = await this.getOrCreateCart(user);

    const [existingItem] = await db
      .select()
      .from(cartItem)
      .where(
        and(
          eq(cartItem.cartId, userCart.id),
          eq(cartItem.productId, productId),
        ),
      );

    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + quantity;

      const [updatedItem] = await db
        .update(cartItem)
        .set({ quantity: newQuantity })
        .where(eq(cartItem.id, existingItem.id))
        .returning();

      return {
        ...updatedItem,
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
        },
      };
    }

    // Add new item to cart — destructure returning() result
    const [newItem] = await db
      .insert(cartItem)
      .values({
        cartId: userCart.id,
        productId: productId,
        quantity: quantity,
      })
      .returning();

    return {
      ...newItem,
      product: {
        id: product.id,
        name: product.name,
        price: product.price,
      },
    };
  }

  // make delete verify ownership — accept user and item id
  async deleteItem(user: User, id: string) {
    const [existingItem] = await db
      .select()
      .from(cartItem)
      .where(eq(cartItem.id, id));

    if (!existingItem) {
      throw new NotFoundException('Item Not Found');
    }

    // verify this cart item belongs to user's cart
    const [ownerCart] = await db
      .select()
      .from(cart)
      .where(eq(cart.id, existingItem.cartId));

    if (!ownerCart || ownerCart.userId !== user.id) {
      throw new ForbiddenException('Not allowed to delete this item');
    }

    await db.delete(cartItem).where(eq(cartItem.id, id)).returning();

    return {
      message: 'Item Deleted Successfully',
    };
  }
}
